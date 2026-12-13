// src/server/services/branding.service.ts
// Multi-tenant White-Label Branding & Custom Settings Persistence Service (Additive / Upsert-Only)

import { SystemRole } from '@prisma/client';
import { prisma } from '@/server/db';
import { AuthSession } from '@/server/auth';
import {
  DEFAULT_BRAND_CONFIG,
  INSTITUTION_PRESETS,
  InstitutionPresetId,
  TenantBrandConfig,
  buildDefaultBrandConfig,
  mergeBrandConfig,
} from '@/lib/branding';

const BRAND_MODULE_SLUG = 'tenant-branding';
const BRAND_RECORD_TITLE = 'BRAND_CONFIG';

const BRAND_ADMIN_ROLES = new Set<string>([
  SystemRole.PLATFORM_SUPER_ADMIN,
  SystemRole.INSTITUTION_ADMIN,
  SystemRole.SCHOOL_PROPRIETOR,
  SystemRole.HEADTEACHER,
  SystemRole.IT_ADMIN,
  SystemRole.REGISTRAR,
]);

export function canManageBranding(session: AuthSession | null | undefined): boolean {
  if (!session) return false;
  if (session.isSuperAdmin) return true;
  return BRAND_ADMIN_ROLES.has(String(session.role));
}

export class BrandingService {
  /**
   * Resolve the active tenant brand config for SSR, API, or public pages.
   * Never throws on cold/empty DB — falls back gracefully to DEFAULT_BRAND_CONFIG.
   */
  static async getBrandConfig(organisationId?: string | null): Promise<TenantBrandConfig> {
    try {
      const org = organisationId
        ? await prisma.organisation.findFirst({
            where: { id: organisationId, isActive: true },
          })
        : await prisma.organisation.findFirst({
            where: { isActive: true },
            orderBy: { createdAt: 'asc' },
          });

      if (!org) {
        return DEFAULT_BRAND_CONFIG;
      }

      const record = await prisma.moduleWorkspaceRecord.findUnique({
        where: {
          organisationId_moduleSlug_title: {
            organisationId: org.id,
            moduleSlug: BRAND_MODULE_SLUG,
            title: BRAND_RECORD_TITLE,
          },
        },
      });

      let storedOverride: Partial<TenantBrandConfig> | null = null;
      if (record?.metadataJson) {
        try {
          storedOverride = JSON.parse(record.metadataJson) as Partial<TenantBrandConfig>;
        } catch {
          storedOverride = null;
        }
      }

      // If no custom branding has been saved yet, use StratosCampus TVET commercial defaults
      // overlaid with the organisation's persisted non-legacy identity fields where appropriate.
      if (!storedOverride) {
        const isLegacyNwuchas = org.code === 'NWUCHAS';
        if (isLegacyNwuchas) {
          return {
            ...DEFAULT_BRAND_CONFIG,
            organisationId: org.id,
          };
        }

        return mergeBrandConfig(DEFAULT_BRAND_CONFIG, {
          organisationId: org.id,
          institutionCode: org.code,
          institutionName: org.name,
          shortName: org.code || org.name.slice(0, 20),
          legalName: org.officialName || org.name,
          email: org.email || DEFAULT_BRAND_CONFIG.email,
          admissionsEmail: org.email || DEFAULT_BRAND_CONFIG.admissionsEmail,
          supportPhone: org.phone || DEFAULT_BRAND_CONFIG.supportPhone,
          address: org.address || DEFAULT_BRAND_CONFIG.address,
          city: org.city || DEFAULT_BRAND_CONFIG.city,
          region: org.province || DEFAULT_BRAND_CONFIG.region,
          country: org.country || DEFAULT_BRAND_CONFIG.country,
          timezone: org.timezone || DEFAULT_BRAND_CONFIG.timezone,
          currency: org.currency || DEFAULT_BRAND_CONFIG.currency,
          logoUrl: org.logoUrl || null,
          primaryColor: org.primaryColor || DEFAULT_BRAND_CONFIG.primaryColor,
        });
      }

      const presetBase = buildDefaultBrandConfig(
        (storedOverride.presetId as InstitutionPresetId) || 'tvet_vocational'
      );

      return mergeBrandConfig(presetBase, {
        ...storedOverride,
        organisationId: org.id,
      });
    } catch {
      return DEFAULT_BRAND_CONFIG;
    }
  }

  /**
   * Upsert the tenant's full white-label branding & customization profile.
   * Synchronizes core identity columns onto Organisation and writes an AuditEvent.
   */
  static async saveBrandConfig(
    organisationId: string,
    input: Partial<TenantBrandConfig>,
    session: AuthSession
  ): Promise<TenantBrandConfig> {
    if (!canManageBranding(session)) {
      throw new Error('Forbidden: You do not have permission to customize institutional branding.');
    }

    const org = await prisma.organisation.findFirst({
      where: { id: organisationId, isActive: true },
    });

    if (!org) {
      throw new Error('Active organisation not found for this session.');
    }

    const existing = await this.getBrandConfig(org.id);
    const presetBase =
      input.presetId && INSTITUTION_PRESETS[input.presetId]
        ? buildDefaultBrandConfig(input.presetId)
        : existing;

    const merged = mergeBrandConfig(existing, {
      ...input,
      organisationId: org.id,
      institutionCode: input.institutionCode || existing.institutionCode || org.code,
      terminology: {
        ...presetBase.terminology,
        ...(existing.terminology || {}),
        ...(input.terminology || {}),
      },
    });

    await prisma.$transaction(async (tx) => {
      await tx.moduleWorkspaceRecord.upsert({
        where: {
          organisationId_moduleSlug_title: {
            organisationId: org.id,
            moduleSlug: BRAND_MODULE_SLUG,
            title: BRAND_RECORD_TITLE,
          },
        },
        update: {
          status: 'ACTIVE',
          summary: `${merged.institutionName} (${merged.presetId})`,
          metadataJson: JSON.stringify(merged),
        },
        create: {
          organisationId: org.id,
          moduleSlug: BRAND_MODULE_SLUG,
          title: BRAND_RECORD_TITLE,
          status: 'ACTIVE',
          summary: `${merged.institutionName} (${merged.presetId})`,
          metadataJson: JSON.stringify(merged),
        },
      });

      // Safely sync core Organisation fields (additive / non-destructive)
      await tx.organisation.update({
        where: { id: org.id },
        data: {
          name: merged.institutionName,
          officialName: merged.legalName || merged.institutionName,
          email: merged.email,
          phone: merged.supportPhone,
          address: merged.address || org.address,
          city: merged.city,
          province: merged.region || org.province,
          country: merged.country,
          timezone: merged.timezone,
          currency: merged.currency,
          logoUrl: merged.logoUrl && merged.logoUrl.length <= 2048 ? merged.logoUrl : org.logoUrl,
          primaryColor: merged.primaryColor,
        },
      });

      await tx.auditEvent.create({
        data: {
          organisationId: org.id,
          userId: session.userId,
          action: 'TENANT_BRANDING_UPDATED',
          entityType: 'Organisation',
          entityId: org.id,
          detailsJson: JSON.stringify({
            institutionName: merged.institutionName,
            shortName: merged.shortName,
            presetId: merged.presetId,
            primaryColor: merged.primaryColor,
            updatedBy: session.email,
          }),
        },
      });
    });

    return merged;
  }
}
