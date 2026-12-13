// src/lib/identity.ts
// StratosCampus — Default Universal Institutional Identity (with backward-compatible alias)

import { DEFAULT_BRAND_CONFIG } from './branding';

export const INSTITUTION_IDENTITY = {
  name: DEFAULT_BRAND_CONFIG.institutionName,
  shortName: DEFAULT_BRAND_CONFIG.shortName,
  campusName: `${DEFAULT_BRAND_CONFIG.city} Main ${DEFAULT_BRAND_CONFIG.terminology.campusSingular}`,
  legalName: DEFAULT_BRAND_CONFIG.legalName,
  address: `${DEFAULT_BRAND_CONFIG.address}, ${DEFAULT_BRAND_CONFIG.city}, ${DEFAULT_BRAND_CONFIG.country}`,
  plotNumber: DEFAULT_BRAND_CONFIG.address,
  street: DEFAULT_BRAND_CONFIG.address,
  area: DEFAULT_BRAND_CONFIG.city,
  district: DEFAULT_BRAND_CONFIG.city,
  province: DEFAULT_BRAND_CONFIG.region,
  country: DEFAULT_BRAND_CONFIG.country,
  established: DEFAULT_BRAND_CONFIG.establishedYear,
  primaryPhone: DEFAULT_BRAND_CONFIG.supportPhone,
  internationalPhone: DEFAULT_BRAND_CONFIG.supportPhone,
  phoneLines: [DEFAULT_BRAND_CONFIG.supportPhone],
  whatsapp: DEFAULT_BRAND_CONFIG.whatsapp,
  whatsappLines: [DEFAULT_BRAND_CONFIG.whatsapp],
  email: DEFAULT_BRAND_CONFIG.email,
  admissionsEmail: DEFAULT_BRAND_CONFIG.admissionsEmail,
  website: DEFAULT_BRAND_CONFIG.websiteUrl.replace(/^https?:\/\//, ''),
  websiteUrl: DEFAULT_BRAND_CONFIG.websiteUrl,
  facebook: 'stratoscampus',
  accreditations: DEFAULT_BRAND_CONFIG.accreditations.map((a) => a.name),
  colors: {
    primary: DEFAULT_BRAND_CONFIG.primaryColor,
    secondary: DEFAULT_BRAND_CONFIG.secondaryColor,
    accent: DEFAULT_BRAND_CONFIG.accentColor,
    tealBlue: DEFAULT_BRAND_CONFIG.primaryColor,
    tealBlueDark: DEFAULT_BRAND_CONFIG.headerBgColor,
    limeGreen: DEFAULT_BRAND_CONFIG.secondaryColor,
    limeGreenDark: DEFAULT_BRAND_CONFIG.secondaryColor,
    pulsePink: DEFAULT_BRAND_CONFIG.accentColor,
    navyHeader: DEFAULT_BRAND_CONFIG.headerBgColor,
    slateDark: '#334155',
  },
} as const;

// Backward-compatible export alias so existing modules continue working seamlessly
export const NWUCHAS_IDENTITY = INSTITUTION_IDENTITY;
export type InstitutionIdentity = typeof INSTITUTION_IDENTITY;
export type NwuchasIdentity = InstitutionIdentity;
