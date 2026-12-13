// tests/white-label-branding.test.ts
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_BRAND_CONFIG,
  INSTITUTION_PRESETS,
  InstitutionPresetId,
  PLATFORM_BRAND,
  buildDefaultBrandConfig,
  hexToRgbString,
  mergeBrandConfig,
  tenantBrandConfigSchema,
} from '../src/lib/branding';

describe('StratosCampus White-Label Branding & Preset Engine', () => {
  it('defaults to the StratosCampus TVET & Vocational flagship preset', () => {
    expect(PLATFORM_BRAND.productName).toBe('StratosCampus');
    expect(DEFAULT_BRAND_CONFIG.presetId).toBe('tvet_vocational');
    expect(DEFAULT_BRAND_CONFIG.terminology.learnerPlural).toBe('Trainees');
    expect(DEFAULT_BRAND_CONFIG.terminology.practicalModuleLabel).toBe('Workshop & Practicals');
  });

  it('validates all 5 institution presets against tenantBrandConfigSchema', () => {
    const presetIds = Object.keys(INSTITUTION_PRESETS) as InstitutionPresetId[];
    expect(presetIds).toHaveLength(5);

    for (const id of presetIds) {
      const cfg = buildDefaultBrandConfig(id);
      const result = tenantBrandConfigSchema.safeParse(cfg);
      expect(result.success, `Preset ${id} failed schema validation`).toBe(true);
    }
  });

  it('rejects unsafe logo URLs (XSS) and invalid hex colors', () => {
    const xssAttempt = tenantBrandConfigSchema.safeParse({
      ...DEFAULT_BRAND_CONFIG,
      logoUrl: 'javascript:alert(1)',
    });
    expect(xssAttempt.success).toBe(false);

    const badColor = tenantBrandConfigSchema.safeParse({
      ...DEFAULT_BRAND_CONFIG,
      primaryColor: 'not-a-hex',
    });
    expect(badColor.success).toBe(false);
  });

  it('accepts safe HTTPS, local path, and base64 image logos', () => {
    for (const validLogo of [
      'https://cdn.example.edu/logo.png',
      '/icons/icon-192.svg',
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB',
      null,
    ]) {
      const res = tenantBrandConfigSchema.safeParse({
        ...DEFAULT_BRAND_CONFIG,
        logoUrl: validLogo,
      });
      expect(res.success).toBe(true);
    }
  });

  it('deep-merges terminology and module toggles without mutating base defaults', () => {
    const base = buildDefaultBrandConfig('tvet_vocational');
    const merged = mergeBrandConfig(base, {
      institutionName: 'Copperbelt Engineering & Trade Institute',
      shortName: 'CETI',
      terminology: {
        ...base.terminology,
        learnerSingular: 'Apprentice',
        learnerPlural: 'Apprentices',
      },
      enabledModules: {
        ...base.enabledModules,
        operations: false,
      },
    });

    expect(merged.institutionName).toBe('Copperbelt Engineering & Trade Institute');
    expect(merged.terminology.learnerPlural).toBe('Apprentices');
    expect(merged.enabledModules.operations).toBe(false);
    expect(base.terminology.learnerPlural).toBe('Trainees');
    expect(base.enabledModules.operations).toBe(true);
  });

  it('converts hex colors to RGB triplets for CSS variables', () => {
    expect(hexToRgbString('#0F4C81')).toBe('15 76 129');
    expect(hexToRgbString('#059669')).toBe('5 150 105');
  });
});
