'use client';

// src/components/branding/BrandLogo.tsx
// Dynamic White-Label Institutional Emblem & Lockup for StratosCampus

import React from 'react';
import { useBrand } from './BrandProvider';
import { TenantBrandConfig } from '@/lib/branding';

export interface BrandLogoProps {
  variant?: 'horizontal' | 'icon' | 'compact' | 'crest' | 'letterhead';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
  showAddress?: boolean;
  brandOverride?: Partial<TenantBrandConfig>;
  inverted?: boolean;
}

export function BrandEmblemSvg({
  size = 44,
  className = '',
  primaryColor,
  secondaryColor,
  accentColor,
  logoUrl,
  alt,
}: {
  size?: number;
  className?: string;
  primaryColor?: string;
  secondaryColor?: string;
  accentColor?: string;
  logoUrl?: string | null;
  alt?: string;
}) {
  const { brand } = useBrand();
  const resolvedLogo = logoUrl !== undefined ? logoUrl : brand.logoUrl;
  const p = primaryColor || brand.primaryColor || '#0F4C81';
  const s = secondaryColor || brand.secondaryColor || '#059669';
  const a = accentColor || brand.accentColor || '#D97706';
  const label = alt || `${brand.shortName} Emblem`;

  if (resolvedLogo) {
    return (
      <img
        src={resolvedLogo}
        alt={label}
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className={`shrink-0 rounded-xl object-contain bg-white/95 p-0.5 shadow-xs ${className}`}
      />
    );
  }

  // Modern geometric StratosCampus adaptive emblem (layered orbital strata + compass peak)
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      className={`shrink-0 ${className}`}
      aria-label={label}
    >
      <defs>
        <linearGradient id="stratosPrimaryGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor={p} />
          <stop offset="100%" stopColor={s} />
        </linearGradient>
      </defs>

      {/* Outer rounded shield container */}
      <rect x="6" y="6" width="108" height="108" rx="28" fill="url(#stratosPrimaryGrad)" />

      {/* Subtle inner geometric strata rings */}
      <circle cx="60" cy="60" r="38" fill="none" stroke="#ffffff" strokeOpacity="0.18" strokeWidth="2.5" />

      {/* Ascending Stratos geometric layers (representing skill progression & elevation) */}
      <path
        d="M 28,74 L 60,54 L 92,74 L 60,92 Z"
        fill="#ffffff"
        fillOpacity="0.28"
      />
      <path
        d="M 28,58 L 60,38 L 92,58 L 60,76 Z"
        fill="#ffffff"
        fillOpacity="0.92"
      />
      {/* Top capstone / beacon accent */}
      <path
        d="M 60,24 L 78,36 L 60,47 L 42,36 Z"
        fill={a}
      />
      <circle cx="60" cy="36" r="4" fill="#ffffff" />
    </svg>
  );
}

export function BrandLogo({
  variant = 'horizontal',
  size = 'md',
  className = '',
  showAddress = false,
  brandOverride,
  inverted = false,
}: BrandLogoProps) {
  const { brand: ctxBrand } = useBrand();
  const brand = brandOverride ? { ...ctxBrand, ...brandOverride } : ctxBrand;
  const iconSize = size === 'sm' ? 34 : size === 'md' ? 44 : size === 'lg' ? 60 : 78;

  if (variant === 'icon') {
    return (
      <BrandEmblemSvg
        size={iconSize}
        className={className}
        primaryColor={brand.primaryColor}
        secondaryColor={brand.secondaryColor}
        accentColor={brand.accentColor}
        logoUrl={brand.logoUrl}
        alt={`${brand.shortName} Emblem`}
      />
    );
  }

  if (variant === 'crest') {
    return (
      <div className={`flex flex-col items-center text-center ${className}`}>
        <BrandEmblemSvg
          size={iconSize + 14}
          primaryColor={brand.primaryColor}
          secondaryColor={brand.secondaryColor}
          accentColor={brand.accentColor}
          logoUrl={brand.logoUrl}
          alt={`${brand.shortName} Crest`}
        />
        <div className="mt-2.5 text-center">
          <span
            className="block text-sm font-black uppercase tracking-wider"
            style={{ color: inverted ? '#ffffff' : brand.headerBgColor }}
          >
            {brand.shortName}
          </span>
          <span
            className="block text-[11px] font-semibold mt-0.5 max-w-[240px]"
            style={{ color: inverted ? '#cbd5e1' : brand.primaryColor }}
          >
            {brand.institutionName}
          </span>
        </div>
      </div>
    );
  }

  if (variant === 'letterhead') {
    return (
      <div
        className={`flex items-center justify-between gap-4 border-b-2 pb-4 ${className}`}
        style={{ borderColor: brand.primaryColor }}
      >
        <div className="flex items-center gap-3.5">
          <BrandEmblemSvg
            size={60}
            primaryColor={brand.primaryColor}
            secondaryColor={brand.secondaryColor}
            accentColor={brand.accentColor}
            logoUrl={brand.logoUrl}
          />
          <div>
            <p
              className="text-base font-black tracking-tight uppercase"
              style={{ color: brand.headerBgColor }}
            >
              {brand.institutionName}
            </p>
            <p className="text-[11px] font-semibold text-slate-600">{brand.tagline}</p>
            {showAddress && (
              <p className="text-[10px] text-slate-500 mt-0.5">
                {brand.address} • {brand.city}, {brand.country} • {brand.email} • {brand.supportPhone}
              </p>
            )}
          </div>
        </div>
        <div className="hidden sm:block text-right text-[10px] text-slate-500">
          <p className="font-bold uppercase tracking-wider" style={{ color: brand.primaryColor }}>
            {brand.shortName}
          </p>
          <p>{brand.websiteUrl}</p>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div className={`flex items-center gap-2.5 min-w-0 ${className}`}>
        <BrandEmblemSvg
          size={iconSize}
          primaryColor={brand.primaryColor}
          secondaryColor={brand.secondaryColor}
          accentColor={brand.accentColor}
          logoUrl={brand.logoUrl}
        />
        <div className="min-w-0">
          <span
            className="block truncate text-sm font-black tracking-tight"
            style={{ color: inverted ? '#ffffff' : brand.headerBgColor }}
          >
            {brand.shortName}
          </span>
          <span
            className="block truncate text-[10px] font-bold uppercase tracking-[0.14em]"
            style={{ color: inverted ? '#94a3b8' : brand.primaryColor }}
          >
            {brand.terminology.commandCenterLabel}
          </span>
        </div>
      </div>
    );
  }

  // Default: horizontal lockup
  return (
    <div className={`flex items-center gap-3 min-w-0 ${className}`}>
      <BrandEmblemSvg
        size={iconSize}
        primaryColor={brand.primaryColor}
        secondaryColor={brand.secondaryColor}
        accentColor={brand.accentColor}
        logoUrl={brand.logoUrl}
      />
      <div className="min-w-0">
        <span
          className="block truncate text-sm sm:text-base font-black tracking-tight leading-tight"
          style={{ color: inverted ? '#ffffff' : brand.headerBgColor }}
        >
          {brand.institutionName}
        </span>
        <span
          className="block truncate text-[11px] font-semibold leading-tight mt-0.5"
          style={{ color: inverted ? '#cbd5e1' : brand.primaryColor }}
        >
          {brand.shortName} • {brand.terminology.commandCenterLabel}
        </span>
        {showAddress && (
          <span className="block truncate text-[10px] text-slate-500 mt-0.5">
            {brand.city}, {brand.country}
          </span>
        )}
      </div>
    </div>
  );
}
