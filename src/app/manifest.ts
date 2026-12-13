import { MetadataRoute } from 'next';
import { PLATFORM_BRAND } from '@/lib/branding';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${PLATFORM_BRAND.productName} — Adaptive Training Institution OS`,
    short_name: PLATFORM_BRAND.productShortName,
    description:
      'Universal, offline-first, white-label management operating system for TVET, vocational, higher education, and corporate training institutions.',
    start_url: '/',
    id: 'io.stratoscampus.os',
    display: 'standalone',
    background_color: '#0B1F3A',
    theme_color: '#0F4C81',
    orientation: 'portrait',
    scope: '/',
    lang: 'en',
    categories: ['education', 'productivity', 'business'],
    icons: [
      {
        src: '/icons/icon-192.svg',
        sizes: '192x192',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
      {
        src: '/icons/icon-512.svg',
        sizes: '512x512',
        type: 'image/svg+xml',
        purpose: 'maskable',
      },
    ],
    shortcuts: [
      {
        name: 'Brand & Customization Studio',
        url: '/settings/branding',
        description: 'Customize institution branding, logo, presets, and terminology',
        icons: [{ src: '/icons/icon-192.svg', sizes: '192x192' }],
      },
      {
        name: 'Programmes & Assessments',
        url: '/modules/academics',
        description: 'Manage training programmes, cohorts, and competency assessments',
        icons: [{ src: '/icons/icon-192.svg', sizes: '192x192' }],
      },
      {
        name: 'Workshops & Practicals',
        url: '/modules/clinical-learning',
        description: 'Track practical logbooks, industrial attachments, and supervisor sign-offs',
        icons: [{ src: '/icons/icon-192.svg', sizes: '192x192' }],
      },
      {
        name: 'Admissions & Intake',
        url: '/modules/admissions',
        description: 'Review applications, screen candidates, and process enrolments',
        icons: [{ src: '/icons/icon-192.svg', sizes: '192x192' }],
      },
    ],
  };
}
