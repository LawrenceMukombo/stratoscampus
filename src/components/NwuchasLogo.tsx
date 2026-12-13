'use client';

// src/components/NwuchasLogo.tsx
// Backward-compatible white-label bridge delegating to dynamic StratosCampus BrandLogo

import React from 'react';
import { BrandEmblemSvg, BrandLogo, BrandLogoProps } from '@/components/branding/BrandLogo';
import { INSTITUTION_IDENTITY, NWUCHAS_IDENTITY } from '@/lib/identity';

export { INSTITUTION_IDENTITY, NWUCHAS_IDENTITY };
export type { InstitutionIdentity, NwuchasIdentity } from '@/lib/identity';
export type NwuchasLogoProps = BrandLogoProps;

export function NwuchasEmblemSvg({ size = 44, className = '' }: { size?: number; className?: string }) {
  return <BrandEmblemSvg size={size} className={className} />;
}

export function NwuchasLogo(props: NwuchasLogoProps) {
  return <BrandLogo {...props} />;
}
