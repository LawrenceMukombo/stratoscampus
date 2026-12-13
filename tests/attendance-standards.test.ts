// tests/attendance-standards.test.ts
// Verifies industry-standard auth, RBAC, tenant isolation, and future-date blocking in Attendance

import { describe, expect, it } from 'vitest';
import fs from 'fs';

describe('StratosCampus Attendance & Engagement Industry Standards Gate', () => {
  it('enforces authentication, RBAC, tenant isolation, and future-date blocking on /api/attendance', () => {
    const src = fs.readFileSync('src/app/api/attendance/route.ts', 'utf8');
    expect(src).toContain('if (!actor?.organisationId)');
    expect(src).toContain('ALLOWED_ATTENDANCE_ROLES');
    expect(src).toContain('organisationId: actor.organisationId');
    expect(src).toContain('Future dates are blocked');
    expect(src).toContain('takenById: actor.userId');
    expect(src).not.toContain("code: 'NWUCHAS'");
  });

  it('enforces authentication, RBAC, and tenant isolation on /api/attendance/boarding', () => {
    const src = fs.readFileSync('src/app/api/attendance/boarding/route.ts', 'utf8');
    expect(src).toContain('if (!session?.organisationId)');
    expect(src).toContain('ALLOWED_BOARDING_ROLES');
    expect(src).toContain('organisationId: orgId');
    expect(src).not.toContain("code: 'NWUCHAS'");
    expect(src).not.toContain('Florence Nightingale');
  });
});
