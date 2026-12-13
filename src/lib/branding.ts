// src/lib/branding.ts
// StratosCampus — Universal White-Label Branding, Terminology & Institution Preset Engine

import { z } from 'zod';

export const PLATFORM_BRAND = {
  productName: 'StratosCampus',
  productShortName: 'StratosCampus',
  productTagline: 'The Adaptive Operating System for Modern Training Institutions',
  version: 'v3.0.0',
  edition: 'Commercial White-Label Suite',
} as const;

export type InstitutionPresetId =
  | 'tvet_vocational'
  | 'higher_ed_university'
  | 'corporate_academy'
  | 'health_clinical'
  | 'tech_bootcamp';

export type AcademicTermModel =
  | 'MODULAR_COMPETENCY'
  | 'TRIMESTER'
  | 'SEMESTER'
  | 'CONTINUOUS_COHORT';

export type GradingScaleModel =
  | 'COMPETENCY_BASED'
  | 'PERCENTAGE'
  | 'GPA_4'
  | 'PASS_MERIT_DISTINCTION';

export interface AccreditationEntry {
  code: string;
  name: string;
  licenseNumber?: string;
  category?: string;
  expiry?: string;
}

export interface TenantTerminology {
  learnerSingular: string;
  learnerPlural: string;
  instructorSingular: string;
  instructorPlural: string;
  programmeSingular: string;
  programmePlural: string;
  cohortSingular: string;
  cohortPlural: string;
  campusSingular: string;
  campusPlural: string;
  practicalModuleLabel: string;
  practicalModuleDesc: string;
  sponsorPortalLabel: string;
  commandCenterLabel: string;
  admissionsLabel: string;
  officialSignatoryName: string;
  officialSignatoryTitle: string;
}

export interface EnabledModulesConfig {
  admissions: boolean;
  academics: boolean;
  attendance: boolean;
  practicalLearning: boolean;
  finance: boolean;
  hr: boolean;
  operations: boolean;
  assets: boolean;
  communications: boolean;
  documents: boolean;
  calendar: boolean;
  portal: boolean;
  integrations: boolean;
}

export interface CustomOperationalSettings {
  enablePublicPortal: boolean;
  enableOnlineApplications: boolean;
  enableOfflineFirstSync: boolean;
  enableMfaForSensitiveModules: boolean;
  defaultAcademicTermModel: AcademicTermModel;
  gradingScale: GradingScaleModel;
  footerText: string;
  poweredByVisible: boolean;
}

export interface TenantBrandConfig {
  organisationId?: string;
  institutionCode: string;
  institutionName: string;
  shortName: string;
  legalName: string;
  tagline: string;
  motto: string;
  establishedYear: number;
  presetId: InstitutionPresetId;

  // Visual Identity
  logoUrl: string | null;
  faviconUrl: string | null;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  headerBgColor: string;
  surfaceStyle: 'light' | 'slate' | 'warm';
  borderRadius: 'sharp' | 'rounded' | 'pill';

  // Contact & Regional
  email: string;
  admissionsEmail: string;
  supportPhone: string;
  whatsapp: string;
  websiteUrl: string;
  address: string;
  city: string;
  region: string;
  country: string;
  timezone: string;
  currency: string;
  currencySymbol: string;
  locale: string;

  // Governance & Customization
  accreditations: AccreditationEntry[];
  terminology: TenantTerminology;
  enabledModules: EnabledModulesConfig;
  customSettings: CustomOperationalSettings;
}

export interface InstitutionPresetDefinition {
  id: InstitutionPresetId;
  name: string;
  shortLabel: string;
  badge: string;
  description: string;
  recommendedFor: string[];
  colors: {
    primaryColor: string;
    secondaryColor: string;
    accentColor: string;
    headerBgColor: string;
  };
  defaultTermModel: AcademicTermModel;
  defaultGradingScale: GradingScaleModel;
  terminology: TenantTerminology;
  enabledModules: EnabledModulesConfig;
  sampleAccreditations: AccreditationEntry[];
}

export const INSTITUTION_PRESETS: Record<InstitutionPresetId, InstitutionPresetDefinition> = {
  tvet_vocational: {
    id: 'tvet_vocational',
    name: 'TVET, Vocational & Technical Institute',
    shortLabel: 'TVET & Vocational',
    badge: 'Flagship Default',
    description:
      'Built for technical colleges, trade schools, polytechnics, and skills centres delivering competency-based training, workshop practicals, and employer-linked apprenticeships.',
    recommendedFor: [
      'Technical & Vocational Colleges',
      'Trade & Skills Training Centres',
      'Polytechnics & Engineering Academies',
      'Apprenticeship & Artisan Institutes',
    ],
    colors: {
      primaryColor: '#0F4C81',
      secondaryColor: '#059669',
      accentColor: '#D97706',
      headerBgColor: '#0B1F3A',
    },
    defaultTermModel: 'MODULAR_COMPETENCY',
    defaultGradingScale: 'COMPETENCY_BASED',
    terminology: {
      learnerSingular: 'Trainee',
      learnerPlural: 'Trainees',
      instructorSingular: 'Trainer',
      instructorPlural: 'Trainers',
      programmeSingular: 'Trade Programme',
      programmePlural: 'Trade Programmes',
      cohortSingular: 'Intake',
      cohortPlural: 'Intakes',
      campusSingular: 'Training Centre',
      campusPlural: 'Training Centres',
      practicalModuleLabel: 'Workshop & Practicals',
      practicalModuleDesc: 'Practical logbooks, industrial attachments, trade tests, and workshop supervisor sign-offs.',
      sponsorPortalLabel: 'Trainee & Employer Portal',
      commandCenterLabel: 'Training Command Centre',
      admissionsLabel: 'Admissions & Intake',
      officialSignatoryName: 'Principal / Training Director',
      officialSignatoryTitle: 'Office of the Principal',
    },
    enabledModules: {
      admissions: true,
      academics: true,
      attendance: true,
      practicalLearning: true,
      finance: true,
      hr: true,
      operations: true,
      assets: true,
      communications: true,
      documents: true,
      calendar: true,
      portal: true,
      integrations: true,
    },
    sampleAccreditations: [
      {
        code: 'TVET-AUTH',
        name: 'National Vocational & Technical Training Authority',
        category: 'Competency-Based Trade & Diploma Programmes',
      },
      {
        code: 'ISO-21001',
        name: 'ISO 21001 Educational Organizations Management',
        category: 'Quality Management System',
      },
    ],
  },

  higher_ed_university: {
    id: 'higher_ed_university',
    name: 'University & Tertiary College',
    shortLabel: 'University & College',
    badge: 'Higher Education',
    description:
      'Designed for multi-faculty universities, colleges, and business schools with semester credits, GPA transcripts, academic senate moderation, and sponsor billing.',
    recommendedFor: [
      'Private & Public Universities',
      'Business & Management Colleges',
      'Teacher Training Colleges',
      'Multi-Campus Tertiary Groups',
    ],
    colors: {
      primaryColor: '#1E3A8A',
      secondaryColor: '#0284C7',
      accentColor: '#CA8A04',
      headerBgColor: '#0F172A',
    },
    defaultTermModel: 'SEMESTER',
    defaultGradingScale: 'GPA_4',
    terminology: {
      learnerSingular: 'Student',
      learnerPlural: 'Students',
      instructorSingular: 'Lecturer',
      instructorPlural: 'Lecturers',
      programmeSingular: 'Academic Programme',
      programmePlural: 'Academic Programmes',
      cohortSingular: 'Cohort',
      cohortPlural: 'Cohorts',
      campusSingular: 'Campus',
      campusPlural: 'Campuses',
      practicalModuleLabel: 'Fieldwork & Capstone Labs',
      practicalModuleDesc: 'Field placements, lab assessments, research supervision, and practicum sign-offs.',
      sponsorPortalLabel: 'Student & Sponsor Portal',
      commandCenterLabel: 'Academic Command Centre',
      admissionsLabel: 'Admissions & Registry',
      officialSignatoryName: 'Academic Registrar',
      officialSignatoryTitle: 'Office of the Registrar',
    },
    enabledModules: {
      admissions: true,
      academics: true,
      attendance: true,
      practicalLearning: true,
      finance: true,
      hr: true,
      operations: true,
      assets: true,
      communications: true,
      documents: true,
      calendar: true,
      portal: true,
      integrations: true,
    },
    sampleAccreditations: [
      {
        code: 'HEA',
        name: 'Higher Education Quality Assurance Authority',
        category: 'Degree & Diploma Institutional Charter',
      },
    ],
  },

  corporate_academy: {
    id: 'corporate_academy',
    name: 'Corporate & Professional Academy',
    shortLabel: 'Corporate Academy',
    badge: 'Executive & CPD',
    description:
      'Tailored for executive education providers, professional certification bodies, and enterprise learning academies running continuous cohorts and B2B sponsor invoicing.',
    recommendedFor: [
      'Corporate Training Providers',
      'Professional Certification Institutes',
      'Executive Education & Leadership Centres',
      'Compliance & Safety Academies',
    ],
    colors: {
      primaryColor: '#0D9488',
      secondaryColor: '#4F46E5',
      accentColor: '#F59E0B',
      headerBgColor: '#0F172A',
    },
    defaultTermModel: 'CONTINUOUS_COHORT',
    defaultGradingScale: 'PASS_MERIT_DISTINCTION',
    terminology: {
      learnerSingular: 'Participant',
      learnerPlural: 'Participants',
      instructorSingular: 'Facilitator',
      instructorPlural: 'Facilitators',
      programmeSingular: 'Certification Track',
      programmePlural: 'Certification Tracks',
      cohortSingular: 'Cohort',
      cohortPlural: 'Cohorts',
      campusSingular: 'Training Hub',
      campusPlural: 'Training Hubs',
      practicalModuleLabel: 'Applied Projects & Labs',
      practicalModuleDesc: 'Applied business projects, simulations, CPD evidence, and mentor sign-offs.',
      sponsorPortalLabel: 'Participant & HR Sponsor Portal',
      commandCenterLabel: 'Academy Operations Hub',
      admissionsLabel: 'Registration & Enrolment',
      officialSignatoryName: 'Director of Executive Programmes',
      officialSignatoryTitle: 'Office of Programmes & Certification',
    },
    enabledModules: {
      admissions: true,
      academics: true,
      attendance: true,
      practicalLearning: true,
      finance: true,
      hr: true,
      operations: false,
      assets: false,
      communications: true,
      documents: true,
      calendar: true,
      portal: true,
      integrations: true,
    },
    sampleAccreditations: [
      {
        code: 'CPD',
        name: 'Continuing Professional Development Accreditation',
        category: 'Executive & Professional Certification',
      },
    ],
  },

  health_clinical: {
    id: 'health_clinical',
    name: 'Health Sciences & Clinical College',
    shortLabel: 'Health & Clinical',
    badge: 'Clinical & Allied',
    description:
      'Specialized for nursing, clinical medicine, pharmacy, and allied health colleges requiring hospital ward rotations, clinical logbooks, OSCE tracking, and council indexing.',
    recommendedFor: [
      'Nursing & Midwifery Colleges',
      'Clinical Medicine & Allied Health Institutes',
      'Medical Simulation Centres',
    ],
    colors: {
      primaryColor: '#007B99',
      secondaryColor: '#16A34A',
      accentColor: '#EC008C',
      headerBgColor: '#0B2545',
    },
    defaultTermModel: 'SEMESTER',
    defaultGradingScale: 'PERCENTAGE',
    terminology: {
      learnerSingular: 'Student',
      learnerPlural: 'Students',
      instructorSingular: 'Clinical Lecturer',
      instructorPlural: 'Clinical Lecturers',
      programmeSingular: 'Health Programme',
      programmePlural: 'Health Programmes',
      cohortSingular: 'Intake Cohort',
      cohortPlural: 'Intake Cohorts',
      campusSingular: 'Campus',
      campusPlural: 'Campuses',
      practicalModuleLabel: 'Clinical Learning & Rotations',
      practicalModuleDesc: 'De-identified clinical logbooks, hospital ward rotations, OSCE checklists, and preceptor sign-offs.',
      sponsorPortalLabel: 'Student & Sponsor Portal',
      commandCenterLabel: 'Clinical College Command Centre',
      admissionsLabel: 'Admissions & Indexing',
      officialSignatoryName: 'Academic Registrar',
      officialSignatoryTitle: 'Office of the Academic Registrar',
    },
    enabledModules: {
      admissions: true,
      academics: true,
      attendance: true,
      practicalLearning: true,
      finance: true,
      hr: true,
      operations: true,
      assets: true,
      communications: true,
      documents: true,
      calendar: true,
      portal: true,
      integrations: true,
    },
    sampleAccreditations: [
      {
        code: 'HEALTH-COUNCIL',
        name: 'Health & Nursing Regulatory Council',
        category: 'Clinical & Nursing Training Accreditation',
      },
    ],
  },

  tech_bootcamp: {
    id: 'tech_bootcamp',
    name: 'Digital, Tech & Hybrid Bootcamp',
    shortLabel: 'Tech & Hybrid',
    badge: 'Modern Cohorts',
    description:
      'Engineered for coding bootcamps, digital skills academies, and hybrid online training providers focused on sprint cohorts, capstone portfolios, and career placement.',
    recommendedFor: [
      'Software & AI Bootcamps',
      'Digital Skills & Creative Academies',
      'Hybrid & Online Training Providers',
    ],
    colors: {
      primaryColor: '#4F46E5',
      secondaryColor: '#06B6D4',
      accentColor: '#10B981',
      headerBgColor: '#111827',
    },
    defaultTermModel: 'CONTINUOUS_COHORT',
    defaultGradingScale: 'COMPETENCY_BASED',
    terminology: {
      learnerSingular: 'Fellow',
      learnerPlural: 'Fellows',
      instructorSingular: 'Mentor',
      instructorPlural: 'Mentors',
      programmeSingular: 'Track',
      programmePlural: 'Tracks',
      cohortSingular: 'Sprint Cohort',
      cohortPlural: 'Sprint Cohorts',
      campusSingular: 'Learning Hub',
      campusPlural: 'Learning Hubs',
      practicalModuleLabel: 'Capstones & Sprints',
      practicalModuleDesc: 'Hands-on technical labs, portfolio capstones, code reviews, and mentor sign-offs.',
      sponsorPortalLabel: 'Fellow & Employer Portal',
      commandCenterLabel: 'Academy Command Centre',
      admissionsLabel: 'Applications & Onboarding',
      officialSignatoryName: 'Head of Learning & Outcomes',
      officialSignatoryTitle: 'Office of Academic Delivery',
    },
    enabledModules: {
      admissions: true,
      academics: true,
      attendance: true,
      practicalLearning: true,
      finance: true,
      hr: true,
      operations: false,
      assets: true,
      communications: true,
      documents: true,
      calendar: true,
      portal: true,
      integrations: true,
    },
    sampleAccreditations: [
      {
        code: 'INDUSTRY-CERT',
        name: 'Industry Competency & Digital Skills Framework',
        category: 'Verified Technical Micro-Credentials',
      },
    ],
  },
};

export const CURATED_COLOR_PALETTES = [
  {
    name: 'Industrial Cobalt (TVET)',
    primaryColor: '#0F4C81',
    secondaryColor: '#059669',
    accentColor: '#D97706',
    headerBgColor: '#0B1F3A',
  },
  {
    name: 'Royal Academic',
    primaryColor: '#1E3A8A',
    secondaryColor: '#0284C7',
    accentColor: '#CA8A04',
    headerBgColor: '#0F172A',
  },
  {
    name: 'Executive Teal',
    primaryColor: '#0D9488',
    secondaryColor: '#4F46E5',
    accentColor: '#F59E0B',
    headerBgColor: '#0F172A',
  },
  {
    name: 'Clinical Precision',
    primaryColor: '#007B99',
    secondaryColor: '#16A34A',
    accentColor: '#EC008C',
    headerBgColor: '#0B2545',
  },
  {
    name: 'Modern Indigo',
    primaryColor: '#4F46E5',
    secondaryColor: '#06B6D4',
    accentColor: '#10B981',
    headerBgColor: '#111827',
  },
  {
    name: 'Heritage Crimson',
    primaryColor: '#991B1B',
    secondaryColor: '#1D4ED8',
    accentColor: '#D97706',
    headerBgColor: '#1C1917',
  },
] as const;

export function buildDefaultBrandConfig(
  presetId: InstitutionPresetId = 'tvet_vocational'
): TenantBrandConfig {
  const preset = INSTITUTION_PRESETS[presetId] || INSTITUTION_PRESETS.tvet_vocational;
  return {
    institutionCode: 'STRATOS-MAIN',
    institutionName: 'StratosCampus Training Institute',
    shortName: 'StratosCampus',
    legalName: 'StratosCampus Training & Vocational Institute',
    tagline: 'Competency-Driven Training & Career Readiness for Tomorrow’s Workforce',
    motto: 'Skills, Innovation & Applied Excellence',
    establishedYear: 2026,
    presetId: preset.id,

    logoUrl: null,
    faviconUrl: null,
    primaryColor: preset.colors.primaryColor,
    secondaryColor: preset.colors.secondaryColor,
    accentColor: preset.colors.accentColor,
    headerBgColor: preset.colors.headerBgColor,
    surfaceStyle: 'light',
    borderRadius: 'rounded',

    email: 'info@stratoscampus.io',
    admissionsEmail: 'admissions@stratoscampus.io',
    supportPhone: '+260 211 000 000',
    whatsapp: '+260 970 000 000',
    websiteUrl: 'https://stratoscampus.io',
    address: 'Plot 100 Innovation Park, Industrial Training District',
    city: 'Lusaka',
    region: 'Lusaka Province',
    country: 'Zambia',
    timezone: 'Africa/Lusaka',
    currency: 'ZMW',
    currencySymbol: 'K',
    locale: 'en-GB',

    accreditations: [...preset.sampleAccreditations],
    terminology: { ...preset.terminology },
    enabledModules: { ...preset.enabledModules },
    customSettings: {
      enablePublicPortal: true,
      enableOnlineApplications: true,
      enableOfflineFirstSync: true,
      enableMfaForSensitiveModules: true,
      defaultAcademicTermModel: preset.defaultTermModel,
      gradingScale: preset.defaultGradingScale,
      footerText: 'All rights reserved. Institutional records are audited and cryptographically verifiable.',
      poweredByVisible: true,
    },
  };
}

export const DEFAULT_BRAND_CONFIG: TenantBrandConfig = buildDefaultBrandConfig('tvet_vocational');

// Safe URL / Data-URL validator for uploaded logos (blocks javascript:, vbscript:, etc.)
const safeLogoUrlSchema = z
  .string()
  .trim()
  .max(400_000)
  .refine(
    (val) =>
      val === '' ||
      /^https?:\/\//i.test(val) ||
      /^\/[a-zA-Z0-9_\-./]+$/.test(val) ||
      /^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,[a-zA-Z0-9+/=]+$/i.test(val),
    'Logo must be a valid HTTPS URL, local asset path, or base64 PNG/JPG/WebP/SVG image.'
  );

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9a-fA-F]{6}$/, 'Color must be a 6-digit hex code (e.g. #0F4C81).');

export const tenantBrandConfigSchema = z.object({
  institutionCode: z.string().trim().min(2).max(40).optional(),
  institutionName: z.string().trim().min(2).max(180),
  shortName: z.string().trim().min(2).max(40),
  legalName: z.string().trim().min(2).max(240).optional(),
  tagline: z.string().trim().max(260).optional(),
  motto: z.string().trim().max(180).optional(),
  establishedYear: z.number().int().min(1800).max(2100).optional(),
  presetId: z.enum([
    'tvet_vocational',
    'higher_ed_university',
    'corporate_academy',
    'health_clinical',
    'tech_bootcamp',
  ]),

  logoUrl: safeLogoUrlSchema.nullable().optional(),
  faviconUrl: safeLogoUrlSchema.nullable().optional(),
  primaryColor: hexColorSchema,
  secondaryColor: hexColorSchema,
  accentColor: hexColorSchema,
  headerBgColor: hexColorSchema,
  surfaceStyle: z.enum(['light', 'slate', 'warm']).optional(),
  borderRadius: z.enum(['sharp', 'rounded', 'pill']).optional(),

  email: z.string().trim().email().max(254),
  admissionsEmail: z.string().trim().email().max(254).optional(),
  supportPhone: z.string().trim().min(4).max(40),
  whatsapp: z.string().trim().max(40).optional(),
  websiteUrl: z.string().trim().max(255).optional(),
  address: z.string().trim().max(500).optional(),
  city: z.string().trim().min(2).max(120),
  region: z.string().trim().max(120).optional(),
  country: z.string().trim().min(2).max(120),
  timezone: z.string().trim().min(2).max(80).optional(),
  currency: z.string().trim().min(3).max(8),
  currencySymbol: z.string().trim().min(1).max(8).optional(),
  locale: z.string().trim().min(2).max(20).optional(),

  accreditations: z
    .array(
      z.object({
        code: z.string().trim().min(1).max(32),
        name: z.string().trim().min(2).max(180),
        licenseNumber: z.string().trim().max(80).optional(),
        category: z.string().trim().max(180).optional(),
        expiry: z.string().trim().max(40).optional(),
      })
    )
    .max(20)
    .optional(),

  terminology: z
    .object({
      learnerSingular: z.string().trim().min(1).max(40),
      learnerPlural: z.string().trim().min(1).max(40),
      instructorSingular: z.string().trim().min(1).max(40),
      instructorPlural: z.string().trim().min(1).max(40),
      programmeSingular: z.string().trim().min(1).max(50),
      programmePlural: z.string().trim().min(1).max(50),
      cohortSingular: z.string().trim().min(1).max(40),
      cohortPlural: z.string().trim().min(1).max(40),
      campusSingular: z.string().trim().min(1).max(40),
      campusPlural: z.string().trim().min(1).max(40),
      practicalModuleLabel: z.string().trim().min(1).max(60),
      practicalModuleDesc: z.string().trim().max(260),
      sponsorPortalLabel: z.string().trim().min(1).max(60),
      commandCenterLabel: z.string().trim().min(1).max(60),
      admissionsLabel: z.string().trim().min(1).max(60),
      officialSignatoryName: z.string().trim().min(1).max(80),
      officialSignatoryTitle: z.string().trim().min(1).max(100),
    })
    .optional(),

  enabledModules: z
    .object({
      admissions: z.boolean(),
      academics: z.boolean(),
      attendance: z.boolean(),
      practicalLearning: z.boolean(),
      finance: z.boolean(),
      hr: z.boolean(),
      operations: z.boolean(),
      assets: z.boolean(),
      communications: z.boolean(),
      documents: z.boolean(),
      calendar: z.boolean(),
      portal: z.boolean(),
      integrations: z.boolean(),
    })
    .optional(),

  customSettings: z
    .object({
      enablePublicPortal: z.boolean(),
      enableOnlineApplications: z.boolean(),
      enableOfflineFirstSync: z.boolean(),
      enableMfaForSensitiveModules: z.boolean(),
      defaultAcademicTermModel: z.enum([
        'MODULAR_COMPETENCY',
        'TRIMESTER',
        'SEMESTER',
        'CONTINUOUS_COHORT',
      ]),
      gradingScale: z.enum([
        'COMPETENCY_BASED',
        'PERCENTAGE',
        'GPA_4',
        'PASS_MERIT_DISTINCTION',
      ]),
      footerText: z.string().trim().max(300),
      poweredByVisible: z.boolean(),
    })
    .optional(),
});

export function mergeBrandConfig(
  base: TenantBrandConfig,
  partial?: Partial<TenantBrandConfig> | null
): TenantBrandConfig {
  if (!partial) return { ...base };
  return {
    ...base,
    ...partial,
    accreditations: partial.accreditations ?? base.accreditations,
    terminology: {
      ...base.terminology,
      ...(partial.terminology ?? {}),
    },
    enabledModules: {
      ...base.enabledModules,
      ...(partial.enabledModules ?? {}),
    },
    customSettings: {
      ...base.customSettings,
      ...(partial.customSettings ?? {}),
    },
  };
}

/**
 * Helper to derive RGB components from a 6-digit hex color for Tailwind/CSS alpha usage.
 */
export function hexToRgbString(hex: string): string {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return '15 76 129';
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return '15 76 129';
  return `${r} ${g} ${b}`;
}
