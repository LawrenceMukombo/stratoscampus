// src/app/settings/licensing/page.tsx
'use client';

import React from 'react';
import { LicensingConsole } from '@/components/admin/LicensingConsole';

export default function LicensingSettingsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      <LicensingConsole />
    </div>
  );
}
