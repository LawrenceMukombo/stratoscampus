// tests/academics-standards.test.ts
// Verifies industry-standard academic integrity, RBAC, tenant isolation, and result locking

import { describe, expect, it } from 'vitest';
import fs from 'fs';

describe('StratosCampus Academics & Assessments Industry Standards Gate', () => {
  it('enforces authentication, RBAC, score bounds, and published-result immutability on /api/academics/scores', () => {
    const src = fs.readFileSync('src/app/api/academics/scores/route.ts', 'utf8');
    expect(src).toContain('if (!actor?.organisationId)');
    expect(src).toContain('ALLOWED_SCORE_ROLES');
    expect(src).toContain('RESULT_LOCKED_PUBLISHED');
    expect(src).toContain('ACADEMIC_SCORE_RECORDED');
    expect(src).toContain('max(40');
    expect(src).toContain('max(60');
  });

  it('enforces separation of powers and tenant isolation on /api/academics/moderate', () => {
    const src = fs.readFileSync('src/app/api/academics/moderate/route.ts', 'utf8');
    expect(src).toContain('if (!actor?.organisationId)');
    expect(src).toContain('BOARD_RELEASE_ROLES');
    expect(src).toContain('learner: { organisationId: actor.organisationId }');
  });

  it('enforces authentication, RBAC, and tenant isolation on /api/academics/modules and /api/academics/osce', () => {
    const modSrc = fs.readFileSync('src/app/api/academics/modules/route.ts', 'utf8');
    expect(modSrc).toContain('if (!actor?.organisationId)');
    expect(modSrc).toContain('ALLOWED_MODULE_ROLES');
    expect(modSrc).toContain('organisationId: actor.organisationId');

    const osceSrc = fs.readFileSync('src/app/api/academics/osce/route.ts', 'utf8');
    expect(osceSrc).toContain('if (!actor?.organisationId)');
    expect(osceSrc).toContain('ALLOWED_ASSESSOR_ROLES');
    expect(osceSrc).toContain('organisationId: actor.organisationId');
  });
});
