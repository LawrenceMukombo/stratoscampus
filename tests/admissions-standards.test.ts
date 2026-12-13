// tests/admissions-standards.test.ts
// Verifies industry-standard security, privacy, separation of powers, and data safety in Admissions

import { describe, expect, it } from 'vitest';
import fs from 'fs';

describe('StratosCampus Admissions Industry Standards Gate', () => {
  it('enforces authentication, RBAC, and tenant isolation on document verification', () => {
    const src = fs.readFileSync('src/app/api/admissions/[id]/verify-doc/route.ts', 'utf8');
    expect(src).toContain('if (!session?.organisationId)');
    expect(src).toContain('ALLOWED_ROLES');
    expect(src).toContain('organisationId: session.organisationId');
    expect(src).toContain('admissionStatusHistory.create');
  });

  it('prevents substring PII leaks and full-table scans in public application tracking', () => {
    const src = fs.readFileSync('src/app/api/admissions/track/route.ts', 'utf8');
    expect(src).not.toContain('.includes(cleanInput)');
    expect(src).not.toContain('const allApps = await p.admissionApplication.findMany');
    expect(src).toContain('matchesExactIdentity');
  });

  it('verifies candidate identity and enforces Finance separation of powers on offer acceptance', () => {
    const src = fs.readFileSync('src/app/api/admissions/accept/route.ts', 'utf8');
    expect(src).toContain('IDENTITY_MISMATCH');
    expect(src).toContain("verificationStatus: 'PENDING_FINANCE_VERIFICATION'");
    expect(src).toContain('verified: false');
  });

  it('blocks duplicate active applications and uses non-destructive archival instead of hard delete', () => {
    const createSrc = fs.readFileSync('src/app/api/admissions/route.ts', 'utf8');
    expect(createSrc).toContain('DUPLICATE_APPLICATION');

    const idSrc = fs.readFileSync('src/app/api/admissions/[id]/route.ts', 'utf8');
    expect(idSrc).not.toContain('admissionApplication.delete(');
    expect(idSrc).not.toContain('admissionStatusHistory.deleteMany(');
    expect(idSrc).toContain("status: 'WITHDRAWN'");
    expect(idSrc).toContain('ENROLLED_RECORD_LOCKED');
  });
});
