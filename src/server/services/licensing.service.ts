// src/server/services/licensing.service.ts
// StratosCampus Commercial Licensing & Entitlements Persistence Service (Additive / Upsert-Only)

import { SubscriptionStatus, SubscriptionTier, SystemRole } from '@prisma/client';
import { prisma } from '@/server/db';
import { AuthSession } from '@/server/auth';
import {
  BillingCycleKey,
  COMMERCIAL_PLANS,
  CommercialTierKey,
  LicenseStatusKey,
  SignedLicensePayload,
  TenantLicenseState,
  buildDefaultTrialLicense,
  evaluateLicenseStatus,
  maskLicenseKey,
  signLicenseKey,
  verifyLicenseKey,
} from '@/lib/licensing';

const LICENSE_MODULE_SLUG = 'tenant-licensing';
const LICENSE_RECORD_TITLE = 'LICENSE_STATE';

const LICENSE_ADMIN_ROLES = new Set<string>([
  SystemRole.PLATFORM_SUPER_ADMIN,
  SystemRole.INSTITUTION_ADMIN,
  SystemRole.SCHOOL_PROPRIETOR,
  SystemRole.HEADTEACHER,
  SystemRole.IT_ADMIN,
]);

export function canManageLicensing(session: AuthSession | null | undefined): boolean {
  if (!session) return false;
  if (session.isSuperAdmin) return true;
  return LICENSE_ADMIN_ROLES.has(String(session.role));
}

export function canIssueVendorLicenseKeys(session: AuthSession | null | undefined): boolean {
  if (!session) return false;
  return Boolean(session.isSuperAdmin || session.role === SystemRole.PLATFORM_SUPER_ADMIN);
}

export class LicensingService {
  /**
   * Fetch live commercial license state + usage counts for an organisation.
   * Gracefully falls back to a 30-day Professional trial if DB has no subscription yet.
   */
  static async getLicenseState(organisationId?: string | null): Promise<TenantLicenseState> {
    try {
      const org = organisationId
        ? await prisma.organisation.findFirst({ where: { id: organisationId, isActive: true } })
        : await prisma.organisation.findFirst({ where: { isActive: true }, orderBy: { createdAt: 'asc' } });

      if (!org) {
        return buildDefaultTrialLicense('STRATOS-MAIN');
      }

      const [sub, record, activeLearners, campuses, staffUsers] = await Promise.all([
        prisma.subscription.findFirst({
          where: { organisationId: org.id },
          orderBy: { updatedAt: 'desc' },
        }),
        prisma.moduleWorkspaceRecord.findUnique({
          where: {
            organisationId_moduleSlug_title: {
              organisationId: org.id,
              moduleSlug: LICENSE_MODULE_SLUG,
              title: LICENSE_RECORD_TITLE,
            },
          },
        }),
        prisma.learner.count({ where: { organisationId: org.id } }),
        prisma.campus.count({ where: { organisationId: org.id, isActive: true } }),
        prisma.staff.count({ where: { organisationId: org.id, isActive: true } }),
      ]);

      let storedMeta: {
        licenseId?: string;
        licenseKeyMasked?: string | null;
        maxCampuses?: number;
        whiteLabelRemovable?: boolean;
      } = {};
      if (record?.metadataJson) {
        try {
          storedMeta = JSON.parse(record.metadataJson);
        } catch {}
      }

      if (!sub) {
        const trial = buildDefaultTrialLicense(org.code);
        return {
          ...trial,
          organisationId: org.id,
          usage: { activeLearners, campuses: Math.max(campuses, 1), staffUsers },
        };
      }

      const tier = (sub.tier as CommercialTierKey) || 'PROFESSIONAL';
      const plan = COMMERCIAL_PLANS[tier] || COMMERCIAL_PLANS.PROFESSIONAL;
      const expiresAtIso = sub.endDate.toISOString();
      const graceIso = sub.gracePeriodEnds ? sub.gracePeriodEnds.toISOString() : null;
      const evaluated = evaluateLicenseStatus(
        expiresAtIso,
        graceIso,
        sub.status as LicenseStatusKey
      );

      return {
        licenseId: storedMeta.licenseId || `LIC-${org.code}-${sub.id.slice(0, 8).toUpperCase()}`,
        organisationId: org.id,
        orgCode: org.code,
        tier,
        planName: plan.name,
        status: evaluated.status,
        billingCycle: (sub.billingCycle as BillingCycleKey) || 'ANNUAL',
        issuedAt: sub.startDate.toISOString(),
        expiresAt: expiresAtIso,
        gracePeriodEnds: graceIso,
        daysRemaining: evaluated.daysRemaining,
        maxActiveLearners: sub.activeLearnerCap,
        maxCampuses: storedMeta.maxCampuses ?? plan.maxCampuses,
        maxStaffUsers: plan.maxStaffUsers,
        usage: {
          activeLearners,
          campuses: Math.max(campuses, 1),
          staffUsers,
        },
        whiteLabelRemovable: storedMeta.whiteLabelRemovable ?? plan.whiteLabelRemovable,
        entitledFeatures: [...plan.features],
        licenseKeyMasked: storedMeta.licenseKeyMasked ?? null,
        autoRenew: sub.autoRenew,
      };
    } catch {
      return buildDefaultTrialLicense('STRATOS-MAIN');
    }
  }

  /**
   * Issue a new cryptographically signed commercial license key (Vendor / Super Admin only).
   */
  static issueLicenseKey(
    input: {
      orgCode: string;
      tier: CommercialTierKey;
      billingCycle: BillingCycleKey;
      durationDays: number;
      maxActiveLearners?: number;
      maxCampuses?: number;
      whiteLabelRemovable?: boolean;
    },
    session: AuthSession
  ): { licenseKey: string; payload: SignedLicensePayload } {
    if (!canIssueVendorLicenseKeys(session)) {
      throw new Error('Forbidden: Only Platform Super Administrators may issue commercial license keys.');
    }

    const plan = COMMERCIAL_PLANS[input.tier];
    const now = new Date();
    const expires = new Date(now.getTime() + input.durationDays * 24 * 60 * 60 * 1000);
    const licenseId = `LIC-${input.orgCode.toUpperCase()}-${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;

    const payload: SignedLicensePayload = {
      licenseId,
      orgCode: input.orgCode.toUpperCase(),
      tier: input.tier,
      billingCycle: input.billingCycle,
      maxActiveLearners: input.maxActiveLearners ?? plan.maxActiveLearners,
      maxCampuses: input.maxCampuses ?? plan.maxCampuses,
      issuedAt: now.toISOString(),
      expiresAt: expires.toISOString(),
      whiteLabelRemovable: input.whiteLabelRemovable ?? plan.whiteLabelRemovable,
    };

    const licenseKey = signLicenseKey(payload);
    return { licenseKey, payload };
  }

  /**
   * Verify and activate a signed STRATOS-* commercial license key for the active tenant.
   */
  static async activateLicenseKey(
    organisationId: string,
    rawKey: string,
    session: AuthSession
  ): Promise<TenantLicenseState> {
    if (!canManageLicensing(session)) {
      throw new Error('Forbidden: Only authorised institution administrators may activate a license key.');
    }

    const verified = verifyLicenseKey(rawKey);
    if (!verified.valid) {
      throw new Error(verified.reason);
    }

    const { payload } = verified;
    const org = await prisma.organisation.findFirst({ where: { id: organisationId, isActive: true } });
    if (!org) {
      throw new Error('Active organisation not found.');
    }

    // Allow wildcard "*" keys or keys bound to the tenant's orgCode
    if (payload.orgCode !== '*' && payload.orgCode.toUpperCase() !== org.code.toUpperCase()) {
      throw new Error(
        `This license key was issued for institution code "${payload.orgCode}" and cannot be activated on "${org.code}".`
      );
    }

    const expiresDate = new Date(payload.expiresAt);
    const graceDate = new Date(expiresDate.getTime() + 14 * 24 * 60 * 60 * 1000);
    const plan = COMMERCIAL_PLANS[payload.tier];
    const masked = maskLicenseKey(rawKey);

    await prisma.$transaction(async (tx) => {
      const existingSub = await tx.subscription.findFirst({
        where: { organisationId: org.id },
        orderBy: { updatedAt: 'desc' },
      });

      const subData = {
        tier: payload.tier as SubscriptionTier,
        status: SubscriptionStatus.ACTIVE,
        activeLearnerCap: payload.maxActiveLearners,
        billingCycle: payload.billingCycle,
        priceZMW: payload.billingCycle === 'ANNUAL' ? plan.annualPriceZMW : plan.monthlyPriceZMW,
        startDate: new Date(payload.issuedAt),
        endDate: expiresDate,
        gracePeriodEnds: graceDate,
        autoRenew: true,
      };

      if (existingSub) {
        await tx.subscription.update({ where: { id: existingSub.id }, data: subData });
      } else {
        await tx.subscription.create({ data: { organisationId: org.id, ...subData } });
      }

      // Sync ModuleEntitlements cleanly via upsert
      for (const feat of plan.features) {
        await tx.moduleEntitlement.upsert({
          where: { organisationId_moduleKey: { organisationId: org.id, moduleKey: feat } },
          update: { isEnabled: true, validUntil: expiresDate },
          create: {
            organisationId: org.id,
            moduleKey: feat,
            isEnabled: true,
            validUntil: expiresDate,
          },
        });
      }

      await tx.moduleWorkspaceRecord.upsert({
        where: {
          organisationId_moduleSlug_title: {
            organisationId: org.id,
            moduleSlug: LICENSE_MODULE_SLUG,
            title: LICENSE_RECORD_TITLE,
          },
        },
        update: {
          status: 'ACTIVE',
          summary: `${plan.name} (${payload.licenseId})`,
          metadataJson: JSON.stringify({
            licenseId: payload.licenseId,
            licenseKeyMasked: masked,
            maxCampuses: payload.maxCampuses,
            whiteLabelRemovable: payload.whiteLabelRemovable,
            activatedBy: session.email,
            activatedAt: new Date().toISOString(),
          }),
        },
        create: {
          organisationId: org.id,
          moduleSlug: LICENSE_MODULE_SLUG,
          title: LICENSE_RECORD_TITLE,
          status: 'ACTIVE',
          summary: `${plan.name} (${payload.licenseId})`,
          metadataJson: JSON.stringify({
            licenseId: payload.licenseId,
            licenseKeyMasked: masked,
            maxCampuses: payload.maxCampuses,
            whiteLabelRemovable: payload.whiteLabelRemovable,
            activatedBy: session.email,
            activatedAt: new Date().toISOString(),
          }),
        },
      });

      await tx.auditEvent.create({
        data: {
          organisationId: org.id,
          userId: session.userId,
          action: 'LICENSE_KEY_ACTIVATED',
          entityType: 'Subscription',
          entityId: org.id,
          detailsJson: JSON.stringify({
            licenseId: payload.licenseId,
            tier: payload.tier,
            expiresAt: payload.expiresAt,
            activatedBy: session.email,
          }),
        },
      });
    });

    return this.getLicenseState(org.id);
  }

  /**
   * Switch subscription plan (e.g. trial or commercial tier upgrade) with full audit logging.
   */
  static async switchPlan(
    organisationId: string,
    tier: CommercialTierKey,
    billingCycle: BillingCycleKey,
    session: AuthSession
  ): Promise<TenantLicenseState> {
    if (!canManageLicensing(session)) {
      throw new Error('Forbidden: Only authorised administrators may change subscription plans.');
    }

    const plan = COMMERCIAL_PLANS[tier];
    if (!plan) {
      throw new Error('Unknown subscription tier.');
    }

    const org = await prisma.organisation.findFirst({ where: { id: organisationId, isActive: true } });
    if (!org) {
      throw new Error('Active organisation not found.');
    }

    const now = new Date();
    const durationDays = billingCycle === 'ANNUAL' ? 365 : billingCycle === 'TERMLY' ? 120 : 30;
    const endDate = new Date(now.getTime() + durationDays * 24 * 60 * 60 * 1000);
    const graceDate = new Date(endDate.getTime() + 14 * 24 * 60 * 60 * 1000);

    await prisma.$transaction(async (tx) => {
      const existingSub = await tx.subscription.findFirst({
        where: { organisationId: org.id },
        orderBy: { updatedAt: 'desc' },
      });

      const subData = {
        tier: tier as SubscriptionTier,
        status: SubscriptionStatus.ACTIVE,
        activeLearnerCap: plan.maxActiveLearners,
        billingCycle,
        priceZMW: billingCycle === 'ANNUAL' ? plan.annualPriceZMW : plan.monthlyPriceZMW,
        startDate: now,
        endDate,
        gracePeriodEnds: graceDate,
        autoRenew: true,
      };

      if (existingSub) {
        await tx.subscription.update({ where: { id: existingSub.id }, data: subData });
      } else {
        await tx.subscription.create({ data: { organisationId: org.id, ...subData } });
      }

      await tx.moduleWorkspaceRecord.upsert({
        where: {
          organisationId_moduleSlug_title: {
            organisationId: org.id,
            moduleSlug: LICENSE_MODULE_SLUG,
            title: LICENSE_RECORD_TITLE,
          },
        },
        update: {
          status: 'ACTIVE',
          summary: `${plan.name} (${billingCycle})`,
          metadataJson: JSON.stringify({
            licenseId: `LIC-${org.code}-${tier}`,
            maxCampuses: plan.maxCampuses,
            whiteLabelRemovable: plan.whiteLabelRemovable,
            updatedBy: session.email,
            updatedAt: now.toISOString(),
          }),
        },
        create: {
          organisationId: org.id,
          moduleSlug: LICENSE_MODULE_SLUG,
          title: LICENSE_RECORD_TITLE,
          status: 'ACTIVE',
          summary: `${plan.name} (${billingCycle})`,
          metadataJson: JSON.stringify({
            licenseId: `LIC-${org.code}-${tier}`,
            maxCampuses: plan.maxCampuses,
            whiteLabelRemovable: plan.whiteLabelRemovable,
            updatedBy: session.email,
            updatedAt: now.toISOString(),
          }),
        },
      });

      await tx.auditEvent.create({
        data: {
          organisationId: org.id,
          userId: session.userId,
          action: 'SUBSCRIPTION_PLAN_UPDATED',
          entityType: 'Subscription',
          entityId: org.id,
          detailsJson: JSON.stringify({ tier, billingCycle, updatedBy: session.email }),
        },
      });
    });

    return this.getLicenseState(org.id);
  }
}
