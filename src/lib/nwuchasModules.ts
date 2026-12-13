export interface NwuchasModule {
  slug: string;
  title: string;
  category: string;
  description: string;
  readiness: 'Seeded development data' | 'Workflow foundation ready' | 'Awaiting authorised inputs';
}

export type PlatformModule = NwuchasModule;

export const platformModules: readonly PlatformModule[] = [
  { slug: 'admissions', title: 'Admissions & intake', category: 'Academic', description: 'Applications, screening, offers, enrolment, and learner identity.', readiness: 'Seeded development data' },
  { slug: 'academics', title: 'Programmes & assessments', category: 'Academic', description: 'Cohorts, competency assessments, results, moderation, and release controls.', readiness: 'Seeded development data' },
  { slug: 'attendance', title: 'Attendance & engagement', category: 'Academic', description: 'Session attendance registers and learner engagement evidence.', readiness: 'Workflow foundation ready' },
  { slug: 'finance', title: 'Finance & payments', category: 'Finance', description: 'Double-entry fee ledger, sequential receipts, mobile money orchestration, and bank reconciliation.', readiness: 'Seeded development data' },
  { slug: 'payments', title: 'Finance & payments (Payment Orchestration)', category: 'Finance', description: 'Consolidated into the Finance & payments workspace.', readiness: 'Workflow foundation ready' },
  { slug: 'hr', title: 'Trainers, staff & HR', category: 'People', description: 'Staff and trainer records, contracts, leave, and controlled payroll preparation.', readiness: 'Workflow foundation ready' },
  { slug: 'clinical-learning', title: 'Workshops, practicals & placements', category: 'Academic', description: 'Practical logbooks, industrial attachments, lab assessments, and supervisor validation.', readiness: 'Workflow foundation ready' },
  { slug: 'operations', title: 'Campus & centre operations', category: 'Operations', description: 'Facilities, workshops, accommodation, transport, and operational service requests.', readiness: 'Awaiting authorised inputs' },
  { slug: 'assets', title: 'Equipment & asset register', category: 'Operations', description: 'Training equipment, machinery, asset maintenance, and capital controls.', readiness: 'Awaiting authorised inputs' },
  { slug: 'communications', title: 'Communications', category: 'Operations', description: 'Audited notices and role-targeted communications.', readiness: 'Seeded development data' },
  { slug: 'documents', title: 'Official documents', category: 'Operations', description: 'Branded institutional letters, transcripts, certificates, and QR verification.', readiness: 'Awaiting authorised inputs' },
  { slug: 'calendar', title: 'Training calendar', category: 'Academic', description: 'Academic terms, intake windows, assessment dates, and approved calendar records.', readiness: 'Seeded development data' },
  { slug: 'parent-portal', title: 'Learner & sponsor portal', category: 'Portals', description: 'Self-service access for learners, employers, guardians, and authorised sponsors.', readiness: 'Awaiting authorised inputs' },
  { slug: 'administration', title: 'Administration & settings', category: 'Administration', description: 'Institution branding, white-label customization, roles, audit records, and access controls.', readiness: 'Seeded development data' },
  { slug: 'integration-status', title: 'Integrations & compliance', category: 'Administration', description: 'Authorisation status for payment gateways, statutory rules, and regulator interfaces.', readiness: 'Awaiting authorised inputs' },
];

export const nwuchasModules = platformModules;

export function findPlatformModule(slug: string): PlatformModule | undefined {
  return platformModules.find((module) => module.slug === slug);
}

export const findNwuchasModule = findPlatformModule;
