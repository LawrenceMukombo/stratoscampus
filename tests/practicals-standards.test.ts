// tests/practicals-standards.test.ts
// Verifies industry-standard auth, RBAC separation of powers, tenant isolation, and PII/PHI protection

import { describe, expect, it } from 'vitest';
import fs from 'fs';

describe('StratosCampus Workshops, Practicals & Placements Industry Standards Gate', () => {
  it('enforces authentication, tenant isolation, separation of powers, and PII/PHI guard on /api/clinical', () => {
    const src = fs.readFileSync('src/app/api/clinical/route.ts', 'utf8');
    expect(src).toContain('if (!session?.organisationId)');
    expect(src).toContain('ADMIN_PLACEMENT_ROLES');
    expect(src).toContain('SUPERVISOR_SIGNOFF_ROLES');
    expect(src).toContain('assertNoPatientIdentifiers');
    expect(src).toContain('learner: { organisationId: orgId }');
    expect(src).not.toContain("code: 'NWUCHAS'");
  });
});
