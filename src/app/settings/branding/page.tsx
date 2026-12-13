// src/app/settings/branding/page.tsx
'use client';

import React from 'react';
import { BrandCustomizationStudio } from '@/components/admin/BrandCustomizationStudio';

export default function BrandingSettingsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <BrandCustomizationStudio />
    </div>
  );
}
