'use client';

// src/components/branding/BrandProvider.tsx
// Global White-Label Brand Context + Live CSS Custom Properties Injector

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  DEFAULT_BRAND_CONFIG,
  INSTITUTION_PRESETS,
  InstitutionPresetId,
  TenantBrandConfig,
  TenantTerminology,
  hexToRgbString,
  mergeBrandConfig,
} from '@/lib/branding';

const STORAGE_KEY = 'stratoscampus_brand_cache_v1';

interface BrandContextValue {
  brand: TenantBrandConfig;
  t: TenantTerminology;
  canEdit: boolean;
  isLoading: boolean;
  setBrand: (next: TenantBrandConfig) => void;
  applyPresetLocally: (presetId: InstitutionPresetId) => TenantBrandConfig;
  saveBrand: (next: TenantBrandConfig) => Promise<{ ok: boolean; message: string; data?: TenantBrandConfig }>;
  refreshBrand: () => Promise<void>;
}

const BrandContext = createContext<BrandContextValue>({
  brand: DEFAULT_BRAND_CONFIG,
  t: DEFAULT_BRAND_CONFIG.terminology,
  canEdit: false,
  isLoading: false,
  setBrand: () => {},
  applyPresetLocally: () => DEFAULT_BRAND_CONFIG,
  saveBrand: async () => ({ ok: false, message: 'BrandProvider not mounted' }),
  refreshBrand: async () => {},
});

function applyBrandCssVariables(config: TenantBrandConfig) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.style.setProperty('--brand-primary', config.primaryColor);
  root.style.setProperty('--brand-primary-rgb', hexToRgbString(config.primaryColor));
  root.style.setProperty('--brand-secondary', config.secondaryColor);
  root.style.setProperty('--brand-secondary-rgb', hexToRgbString(config.secondaryColor));
  root.style.setProperty('--brand-accent', config.accentColor);
  root.style.setProperty('--brand-accent-rgb', hexToRgbString(config.accentColor));
  root.style.setProperty('--brand-header', config.headerBgColor);
  root.style.setProperty('--brand-header-rgb', hexToRgbString(config.headerBgColor));
}

export function BrandProvider({
  initialBrand,
  children,
}: {
  initialBrand?: TenantBrandConfig;
  children: React.ReactNode;
}) {
  const [brand, setBrandState] = useState<TenantBrandConfig>(initialBrand || DEFAULT_BRAND_CONFIG);
  const [canEdit, setCanEdit] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const setBrand = useCallback((next: TenantBrandConfig) => {
    setBrandState(next);
    applyBrandCssVariables(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('stratoscampus:brand-updated', { detail: next }));
    } catch {
      // Ignore storage quota / private mode restrictions
    }
  }, []);

  // Apply CSS variables immediately whenever brand changes
  useEffect(() => {
    applyBrandCssVariables(brand);
  }, [brand]);

  const refreshBrand = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/branding', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const merged = mergeBrandConfig(DEFAULT_BRAND_CONFIG, json.data);
          setBrand(merged);
          setCanEdit(Boolean(json.canEdit));
        }
      }
    } catch {
      // Offline-first fallback: load last cached brand config if available
      try {
        const cached = localStorage.getItem(STORAGE_KEY);
        if (cached) {
          const parsed = JSON.parse(cached) as Partial<TenantBrandConfig>;
          setBrandState(mergeBrandConfig(DEFAULT_BRAND_CONFIG, parsed));
        }
      } catch {}
    } finally {
      setIsLoading(false);
    }
  }, [setBrand]);

  useEffect(() => {
    refreshBrand();
  }, [refreshBrand]);

  const applyPresetLocally = useCallback(
    (presetId: InstitutionPresetId): TenantBrandConfig => {
      const preset = INSTITUTION_PRESETS[presetId] || INSTITUTION_PRESETS.tvet_vocational;
      const next: TenantBrandConfig = {
        ...brand,
        presetId: preset.id,
        primaryColor: preset.colors.primaryColor,
        secondaryColor: preset.colors.secondaryColor,
        accentColor: preset.colors.accentColor,
        headerBgColor: preset.colors.headerBgColor,
        terminology: { ...preset.terminology },
        enabledModules: { ...preset.enabledModules },
        customSettings: {
          ...brand.customSettings,
          defaultAcademicTermModel: preset.defaultTermModel,
          gradingScale: preset.defaultGradingScale,
        },
      };
      setBrand(next);
      return next;
    },
    [brand, setBrand]
  );

  const saveBrand = useCallback(
    async (next: TenantBrandConfig) => {
      try {
        const res = await fetch('/api/branding', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify(next),
        });
        const json = await res.json();
        if (!res.ok || !json.success) {
          return {
            ok: false,
            message: json.message || 'Unable to save branding configuration.',
          };
        }
        const saved = mergeBrandConfig(DEFAULT_BRAND_CONFIG, json.data);
        setBrand(saved);
        return {
          ok: true,
          message: json.message || 'Branding and custom settings published successfully.',
          data: saved,
        };
      } catch (err: any) {
        return {
          ok: false,
          message: err?.message || 'Network error while saving branding configuration.',
        };
      }
    },
    [setBrand]
  );

  const value = useMemo<BrandContextValue>(
    () => ({
      brand,
      t: brand.terminology,
      canEdit,
      isLoading,
      setBrand,
      applyPresetLocally,
      saveBrand,
      refreshBrand,
    }),
    [brand, canEdit, isLoading, setBrand, applyPresetLocally, saveBrand, refreshBrand]
  );

  return <BrandContext.Provider value={value}>{children}</BrandContext.Provider>;
}

export function useBrand(): BrandContextValue {
  return useContext(BrandContext);
}
