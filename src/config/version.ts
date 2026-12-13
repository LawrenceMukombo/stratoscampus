// src/config/version.ts
/**
 * StratosCampus — Adaptive Operating System for Modern Training Institutions
 * Central Platform Versioning & Release Metadata
 */

export interface VersionInfo {
  productName: string;
  version: string;
  buildId: string;
  releaseDate: string;
  releaseName: string;
  environment: 'production' | 'staging' | 'development';
  institution: string;
  accreditation: string[];
  changelog: {
    version: string;
    date: string;
    title: string;
    highlights: string[];
  }[];
}

export const SYSTEM_VERSION: VersionInfo = {
  productName: 'StratosCampus',
  version: 'v3.0.0',
  buildId: 'STRATOS-OS-2026.12-WL',
  releaseDate: '2026-12-13',
  releaseName: 'StratosCampus Commercial White-Label & Adaptive TVET Release',
  environment: 'production',
  institution: 'StratosCampus Training Platform',
  accreditation: [
    'Multi-Institution White-Label Ready',
    'TVET & Competency-Based Education (CBET)',
    'Higher Education & Corporate Academy Presets',
    'ISO 21001 Aligned Governance & Audit Trail',
  ],
  changelog: [
    {
      version: 'v3.0.0',
      date: '2026-12-13',
      title: 'StratosCampus Universal White-Label Platform & Customization Studio',
      highlights: [
        'Rebuilt platform as StratosCampus — adaptable by any TVET, vocational, university, corporate, or clinical training institution',
        'Launched Live Brand & Customization Studio with custom logo upload, live CSS variable theming, and curated palettes',
        'Added 5 one-click Institution Presets (TVET/Vocational default, University/College, Corporate Academy, Health & Clinical, Tech Bootcamp)',
        'Introduced Adaptive Terminology Engine so navigation, portals, and certificates match each institution’s exact vocabulary',
        'Added per-tenant Modular Feature Toggles and dynamic Accreditation/Regulator management',
      ],
    },
    {
      version: 'v2.4.0',
      date: '2026-10-27',
      title: 'Enterprise Security Hardening, Inactivity Auto-Lock & HR Suite',
      highlights: [
        'Added configurable inactivity security auto-lock and Quick PIN fast re-authentication',
        'Enhanced HR Console with licensure tracking and leave management',
        'Added interactive Document Verification modal with auditable sign-offs',
      ],
    },
    {
      version: 'v2.3.0',
      date: '2026-10-25',
      title: 'Double-Entry Financial Ledger & Mobile Money Collections',
      highlights: [
        'Integrated Mobile Money collections and bank statement reconciliations',
        'Enforced real-time double-entry learner fee accounting and sponsor billing',
      ],
    },
  ],
};
