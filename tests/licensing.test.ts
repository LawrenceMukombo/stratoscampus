// tests/licensing.test.ts
import { describe, expect, it } from 'vitest';
import {
  COMMERCIAL_PLANS,
  SignedLicensePayload,
  buildDefaultTrialLicense,
  evaluateLicenseStatus,
  isFeatureEntitled,
  isQuotaExceeded,
  maskLicenseKey,
  signLicenseKey,
  verifyLicenseKey,
} from '../src/lib/licensing';

describe('StratosCampus Commercial Licensing & Entitlement Engine', () => {
  const testSecret = 'test-signing-secret-2026';

  it('signs and verifies an offline commercial license key', () => {
    const payload: SignedLicensePayload = {
      licenseId: 'LIC-CETI-2026-0001',
      orgCode: 'CETI',
      tier: 'PROFESSIONAL',
      billingCycle: 'ANNUAL',
      maxActiveLearners: 2500,
      maxCampuses: 8,
      issuedAt: '2026-12-01T00:00:00.000Z',
      expiresAt: '2027-12-01T00:00:00.000Z',
      whiteLabelRemovable: true,
    };

    const key = signLicenseKey(payload, testSecret);
    expect(key.startsWith('STRATOS-')).toBe(true);

    const verified = verifyLicenseKey(key, testSecret);
    expect(verified.valid).toBe(true);
    if (verified.valid) {
      expect(verified.payload.licenseId).toBe('LIC-CETI-2026-0001');
      expect(verified.payload.tier).toBe('PROFESSIONAL');
      expect(verified.payload.whiteLabelRemovable).toBe(true);
    }
  });

  it('rejects tampered or forged license keys', () => {
    const payload: SignedLicensePayload = {
      licenseId: 'LIC-TEST-001',
      orgCode: 'TEST',
      tier: 'COMMUNITY_STARTER',
      billingCycle: 'MONTHLY',
      maxActiveLearners: 150,
      maxCampuses: 1,
      issuedAt: '2026-12-01T00:00:00.000Z',
      expiresAt: '2027-01-01T00:00:00.000Z',
      whiteLabelRemovable: false,
    };

    const key = signLicenseKey(payload, testSecret);
    const tampered = `${key.slice(0, -2)}FF`;

    expect(verifyLicenseKey(tampered, testSecret).valid).toBe(false);
    expect(verifyLicenseKey('INVALID-KEY', testSecret).valid).toBe(false);
    expect(verifyLicenseKey(key, 'wrong-secret').valid).toBe(false);
  });

  it('evaluates ACTIVE, GRACE_PERIOD, EXPIRED, and SUSPENDED states accurately', () => {
    const now = new Date('2026-12-15T12:00:00.000Z');

    expect(
      evaluateLicenseStatus('2027-01-15T12:00:00.000Z', '2027-01-29T12:00:00.000Z', 'ACTIVE', now).status
    ).toBe('ACTIVE');

    expect(
      evaluateLicenseStatus('2026-12-10T12:00:00.000Z', '2026-12-24T12:00:00.000Z', 'ACTIVE', now).status
    ).toBe('GRACE_PERIOD');

    expect(
      evaluateLicenseStatus('2026-11-01T12:00:00.000Z', '2026-11-15T12:00:00.000Z', 'ACTIVE', now).status
    ).toBe('EXPIRED');

    expect(
      evaluateLicenseStatus('2027-12-15T12:00:00.000Z', null, 'SUSPENDED', now).status
    ).toBe('SUSPENDED');
  });

  it('enforces tier feature entitlements and learner/campus quotas', () => {
    const starterFeatures = COMMERCIAL_PLANS.COMMUNITY_STARTER.features;
    const proFeatures = COMMERCIAL_PLANS.PROFESSIONAL.features;

    expect(
      isFeatureEntitled({ status: 'ACTIVE', entitledFeatures: starterFeatures }, 'white_label_remove_powered_by')
    ).toBe(false);
    expect(
      isFeatureEntitled({ status: 'ACTIVE', entitledFeatures: proFeatures }, 'white_label_remove_powered_by')
    ).toBe(true);
    expect(
      isFeatureEntitled({ status: 'EXPIRED', entitledFeatures: proFeatures }, 'core_admissions')
    ).toBe(false);

    expect(isQuotaExceeded(150, 150)).toBe(true);
    expect(isQuotaExceeded(149, 150)).toBe(false);
    expect(isQuotaExceeded(50000, -1)).toBe(false); // unlimited
  });

  it('masks license keys safely and builds a valid 30-day default trial', () => {
    const trial = buildDefaultTrialLicense('DEMO');
    expect(trial.status).toBe('TRIAL');
    expect(trial.daysRemaining).toBe(30);
    expect(maskLicenseKey('STRATOS-ABCDEFGHIJKLMNOPQRSTUVWXYZ.1234567890')).toContain('••••••');
  });
});
