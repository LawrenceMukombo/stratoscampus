// src/lib/licensing.ts
// StratosCampus Commercial Licensing, Tiers, Feature Entitlements & Signed Key Verification

import crypto from 'crypto';
import { z } from 'zod';

export type CommercialTierKey =
  | 'COMMUNITY_STARTER'
  | 'GROWING_SCHOOL'
  | 'PROFESSIONAL'
  | 'CAMPUS_PLUS'
  | 'ENTERPRISE_GROUP';

export type LicenseStatusKey =
  | 'TRIAL'
  | 'ACTIVE'
  | 'GRACE_PERIOD'
  | 'SUSPENDED'
  | 'EXPIRED';

export type BillingCycleKey = 'MONTHLY' | 'TERMLY' | 'ANNUAL';

export type LicensedFeatureKey =
  | 'core_admissions'
  | 'core_academics'
  | 'core_finance'
  | 'practical_workshops'
  | 'hr_payroll'
  | 'mobile_money'
  | 'custom_logo_colors'
  | 'custom_terminology'
  | 'white_label_remove_powered_by'
  | 'asset_register'
  | 'qr_official_documents'
  | 'multi_campus'
  | 'api_integrations'
  | 'enforced_mfa_sso'
  | 'data_sovereignty_exports';

export interface CommercialPlanDefinition {
  tier: CommercialTierKey;
  name: string;
  tagline: string;
  badge?: string;
  monthlyPriceUSD: number;
  annualPriceUSD: number;
  monthlyPriceZMW: number;
  annualPriceZMW: number;
  maxActiveLearners: number; // -1 = unlimited
  maxCampuses: number; // -1 = unlimited
  maxStaffUsers: number; // -1 = unlimited
  whiteLabelRemovable: boolean;
  supportSla: string;
  features: LicensedFeatureKey[];
  highlights: string[];
}

export const COMMERCIAL_PLANS: Record<CommercialTierKey, CommercialPlanDefinition> = {
  COMMUNITY_STARTER: {
    tier: 'COMMUNITY_STARTER',
    name: 'Starter Institute',
    tagline: 'For emerging skills centres & single-site academies',
    monthlyPriceUSD: 49,
    annualPriceUSD: 490,
    monthlyPriceZMW: 1250,
    annualPriceZMW: 12500,
    maxActiveLearners: 150,
    maxCampuses: 1,
    maxStaffUsers: 15,
    whiteLabelRemovable: false,
    supportSla: 'Email support (48h response)',
    features: [
      'core_admissions',
      'core_academics',
      'core_finance',
      'custom_logo_colors',
    ],
    highlights: [
      'Up to 150 active learners & 1 training centre',
      'Admissions, Programmes, Attendance & Fee Ledger',
      'Custom institution logo & color palette',
      'Offline-first mobile PWA access',
    ],
  },
  GROWING_SCHOOL: {
    tier: 'GROWING_SCHOOL',
    name: 'Growth Training Centre',
    tagline: 'For expanding TVET institutes & technical colleges',
    badge: 'Popular for TVET',
    monthlyPriceUSD: 149,
    annualPriceUSD: 1490,
    monthlyPriceZMW: 3800,
    annualPriceZMW: 38000,
    maxActiveLearners: 600,
    maxCampuses: 3,
    maxStaffUsers: 60,
    whiteLabelRemovable: false,
    supportSla: 'Priority email & WhatsApp (24h)',
    features: [
      'core_admissions',
      'core_academics',
      'core_finance',
      'practical_workshops',
      'hr_payroll',
      'mobile_money',
      'custom_logo_colors',
      'custom_terminology',
      'multi_campus',
    ],
    highlights: [
      'Up to 600 active learners & 3 training centres',
      'Workshops, Practicals & Industrial Attachment Logbooks',
      'Staff HR, Contracts & Statutory Payroll',
      'Mobile Money collections & Custom Terminology Engine',
    ],
  },
  PROFESSIONAL: {
    tier: 'PROFESSIONAL',
    name: 'Professional College',
    tagline: 'Full white-label OS for accredited colleges & academies',
    badge: 'Recommended',
    monthlyPriceUSD: 349,
    annualPriceUSD: 3490,
    monthlyPriceZMW: 8900,
    annualPriceZMW: 89000,
    maxActiveLearners: 2500,
    maxCampuses: 8,
    maxStaffUsers: 250,
    whiteLabelRemovable: true,
    supportSla: 'Dedicated account engineer (8h SLA)',
    features: [
      'core_admissions',
      'core_academics',
      'core_finance',
      'practical_workshops',
      'hr_payroll',
      'mobile_money',
      'custom_logo_colors',
      'custom_terminology',
      'white_label_remove_powered_by',
      'asset_register',
      'qr_official_documents',
      'multi_campus',
      'api_integrations',
    ],
    highlights: [
      'Up to 2,500 active learners & 8 campuses',
      '100% White-Label (remove "Powered by StratosCampus")',
      'Equipment & Asset Register + QR-Verifiable Certificates',
      'Bank reconciliation, API webhooks & Sponsor Portals',
    ],
  },
  CAMPUS_PLUS: {
    tier: 'CAMPUS_PLUS',
    name: 'Campus Plus',
    tagline: 'Expanded white-label capacity for large tertiary colleges',
    monthlyPriceUSD: 499,
    annualPriceUSD: 4990,
    monthlyPriceZMW: 12500,
    annualPriceZMW: 125000,
    maxActiveLearners: 5000,
    maxCampuses: 15,
    maxStaffUsers: 500,
    whiteLabelRemovable: true,
    supportSla: 'Priority 4h SLA + quarterly review',
    features: [
      'core_admissions',
      'core_academics',
      'core_finance',
      'practical_workshops',
      'hr_payroll',
      'mobile_money',
      'custom_logo_colors',
      'custom_terminology',
      'white_label_remove_powered_by',
      'asset_register',
      'qr_official_documents',
      'multi_campus',
      'api_integrations',
      'enforced_mfa_sso',
    ],
    highlights: [
      'Up to 5,000 active learners & 15 campuses',
      'Full White-Label + Enforced 2FA/MFA across sensitive modules',
      'All TVET, Higher-Ed, Clinical & Corporate presets unlocked',
    ],
  },
  ENTERPRISE_GROUP: {
    tier: 'ENTERPRISE_GROUP',
    name: 'Enterprise Multi-Campus Group',
    tagline: 'Unlimited scale for national training networks & universities',
    badge: 'Unlimited',
    monthlyPriceUSD: 899,
    annualPriceUSD: 8990,
    monthlyPriceZMW: 22500,
    annualPriceZMW: 225000,
    maxActiveLearners: -1,
    maxCampuses: -1,
    maxStaffUsers: -1,
    whiteLabelRemovable: true,
    supportSla: '24/7 Mission-Critical SLA & Onboarding',
    features: [
      'core_admissions',
      'core_academics',
      'core_finance',
      'practical_workshops',
      'hr_payroll',
      'mobile_money',
      'custom_logo_colors',
      'custom_terminology',
      'white_label_remove_powered_by',
      'asset_register',
      'qr_official_documents',
      'multi_campus',
      'api_integrations',
      'enforced_mfa_sso',
      'data_sovereignty_exports',
    ],
    highlights: [
      'Unlimited learners, campuses, and staff seats',
      'Full White-Label + Custom Domain + Data Sovereignty Backups',
      'Dedicated multi-country & multi-currency governance',
      '24/7 enterprise SLA & custom regulator integrations',
    ],
  },
};

export const PUBLIC_COMMERCIAL_TIERS: CommercialPlanDefinition[] = [
  COMMERCIAL_PLANS.COMMUNITY_STARTER,
  COMMERCIAL_PLANS.GROWING_SCHOOL,
  COMMERCIAL_PLANS.PROFESSIONAL,
  COMMERCIAL_PLANS.ENTERPRISE_GROUP,
];

export interface SignedLicensePayload {
  licenseId: string;
  orgCode: string;
  tier: CommercialTierKey;
  billingCycle: BillingCycleKey;
  maxActiveLearners: number;
  maxCampuses: number;
  issuedAt: string; // ISO date
  expiresAt: string; // ISO date
  whiteLabelRemovable: boolean;
}

export interface TenantLicenseState {
  licenseId: string;
  organisationId?: string;
  orgCode: string;
  tier: CommercialTierKey;
  planName: string;
  status: LicenseStatusKey;
  billingCycle: BillingCycleKey;
  issuedAt: string;
  expiresAt: string;
  gracePeriodEnds: string | null;
  daysRemaining: number;
  maxActiveLearners: number;
  maxCampuses: number;
  maxStaffUsers: number;
  usage: {
    activeLearners: number;
    campuses: number;
    staffUsers: number;
  };
  whiteLabelRemovable: boolean;
  entitledFeatures: LicensedFeatureKey[];
  licenseKeyMasked: string | null;
  autoRenew: boolean;
}

function getSigningSecret(): string {
  return (
    process.env.LICENSE_SIGNING_SECRET ||
    process.env.JWT_SECRET ||
    'stratoscampus-default-license-signing-key-v3'
  );
}

/**
 * Generate a cryptographically signed, offline-verifiable StratosCampus license key.
 * Format: STRATOS-<base64url(payload)>.<hmacSha256Hex16>
 */
export function signLicenseKey(payload: SignedLicensePayload, secretOverride?: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', secretOverride || getSigningSecret())
    .update(encoded)
    .digest('hex')
    .slice(0, 24)
    .toUpperCase();
  return `STRATOS-${encoded}.${sig}`;
}

export function verifyLicenseKey(
  rawKey: string,
  secretOverride?: string
): { valid: true; payload: SignedLicensePayload } | { valid: false; reason: string } {
  const trimmed = rawKey.trim();
  if (!trimmed.startsWith('STRATOS-')) {
    return { valid: false, reason: 'License key must start with "STRATOS-".' };
  }

  const withoutPrefix = trimmed.slice('STRATOS-'.length);
  const dotIdx = withoutPrefix.lastIndexOf('.');
  if (dotIdx <= 0) {
    return { valid: false, reason: 'Malformed license key format.' };
  }

  const encoded = withoutPrefix.slice(0, dotIdx);
  const providedSig = withoutPrefix.slice(dotIdx + 1).toUpperCase();

  const expectedSig = crypto
    .createHmac('sha256', secretOverride || getSigningSecret())
    .update(encoded)
    .digest('hex')
    .slice(0, 24)
    .toUpperCase();

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, reason: 'License signature verification failed (invalid or tampered key).' };
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SignedLicensePayload;
    if (!parsed.licenseId || !parsed.tier || !parsed.expiresAt || !COMMERCIAL_PLANS[parsed.tier]) {
      return { valid: false, reason: 'License payload is missing required fields or has an unknown tier.' };
    }
    return { valid: true, payload: parsed };
  } catch {
    return { valid: false, reason: 'Unable to decode license payload.' };
  }
}

export function maskLicenseKey(key?: string | null): string | null {
  if (!key) return null;
  if (key.length <= 24) return key;
  return `${key.slice(0, 14)}••••••${key.slice(-10)}`;
}

export function evaluateLicenseStatus(
  expiresAtIso: string,
  gracePeriodEndsIso?: string | null,
  currentStatus?: LicenseStatusKey,
  now: Date = new Date()
): { status: LicenseStatusKey; daysRemaining: number } {
  if (currentStatus === 'SUSPENDED') {
    return { status: 'SUSPENDED', daysRemaining: 0 };
  }

  const expires = new Date(expiresAtIso);
  const diffMs = expires.getTime() - now.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  if (daysRemaining > 0) {
    return {
      status: currentStatus === 'TRIAL' ? 'TRIAL' : 'ACTIVE',
      daysRemaining,
    };
  }

  if (gracePeriodEndsIso) {
    const grace = new Date(gracePeriodEndsIso);
    if (now.getTime() <= grace.getTime()) {
      return { status: 'GRACE_PERIOD', daysRemaining: 0 };
    }
  }

  return { status: 'EXPIRED', daysRemaining: 0 };
}

export function isFeatureEntitled(
  license: Pick<TenantLicenseState, 'status' | 'entitledFeatures'>,
  feature: LicensedFeatureKey
): boolean {
  if (license.status === 'EXPIRED' || license.status === 'SUSPENDED') {
    return false;
  }
  return license.entitledFeatures.includes(feature);
}

export function isQuotaExceeded(current: number, cap: number): boolean {
  if (cap < 0) return false; // -1 = unlimited
  return current >= cap;
}

export function buildDefaultTrialLicense(orgCode = 'STRATOS-MAIN'): TenantLicenseState {
  const plan = COMMERCIAL_PLANS.PROFESSIONAL;
  const now = new Date();
  const expires = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
  const grace = new Date(expires.getTime() + 14 * 24 * 60 * 60 * 1000);

  return {
    licenseId: `LIC-TRIAL-${orgCode}`,
    orgCode,
    tier: plan.tier,
    planName: plan.name,
    status: 'TRIAL',
    billingCycle: 'ANNUAL',
    issuedAt: now.toISOString(),
    expiresAt: expires.toISOString(),
    gracePeriodEnds: grace.toISOString(),
    daysRemaining: 30,
    maxActiveLearners: plan.maxActiveLearners,
    maxCampuses: plan.maxCampuses,
    maxStaffUsers: plan.maxStaffUsers,
    usage: {
      activeLearners: 0,
      campuses: 1,
      staffUsers: 1,
    },
    whiteLabelRemovable: plan.whiteLabelRemovable,
    entitledFeatures: [...plan.features],
    licenseKeyMasked: null,
    autoRenew: true,
  };
}

export const issueLicenseSchema = z.object({
  orgCode: z.string().trim().min(2).max(40),
  tier: z.enum([
    'COMMUNITY_STARTER',
    'GROWING_SCHOOL',
    'PROFESSIONAL',
    'CAMPUS_PLUS',
    'ENTERPRISE_GROUP',
  ]),
  billingCycle: z.enum(['MONTHLY', 'TERMLY', 'ANNUAL']).default('ANNUAL'),
  durationDays: z.number().int().min(7).max(1825).default(365),
  maxActiveLearners: z.number().int().min(-1).max(1_000_000).optional(),
  maxCampuses: z.number().int().min(-1).max(1000).optional(),
  whiteLabelRemovable: z.boolean().optional(),
});
