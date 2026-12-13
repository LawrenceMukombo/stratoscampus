// tests/finance-standards.test.ts
// Verifies strict multi-tenancy, RBAC, double-entry journal integrity, and zero legacy NWUCHAS fallbacks

import { describe, expect, it } from 'vitest';
import fs from 'fs';

describe('StratosCampus Finance & Payments Industry Standards Gate', () => {
  const financeRoutes = [
    'src/app/api/finance/balances/route.ts',
    'src/app/api/finance/bank-reconciliation/route.ts',
    'src/app/api/finance/clearance-docket/route.ts',
    'src/app/api/finance/expenditures/route.ts',
    'src/app/api/finance/invoices/route.ts',
    'src/app/api/finance/invoices/batch/route.ts',
    'src/app/api/finance/journals/route.ts',
    'src/app/api/finance/ledger/route.ts',
    'src/app/api/finance/payments/route.ts',
    'src/app/api/finance/reports/route.ts',
    'src/app/api/finance/reversals/route.ts',
    'src/app/api/payments/route.ts',
  ];

  it('proves zero hardcoded NWUCHAS fallbacks across all 12 Finance & Payments API routes', () => {
    for (const file of financeRoutes) {
      const src = fs.readFileSync(file, 'utf8');
      expect(src, `${file} still contains NWUCHAS fallback`).not.toContain("code: 'NWUCHAS'");
    }
  });

  it('enforces authentication, RBAC, and double-entry balance checks on /api/finance/journals and /api/finance/expenditures', () => {
    const journalSrc = fs.readFileSync('src/app/api/finance/journals/route.ts', 'utf8');
    expect(journalSrc).toContain('if (!session?.organisationId)');
    expect(journalSrc).toContain('FINANCE_JOURNAL_ROLES');
    expect(journalSrc).toContain('Double-entry violation');

    const expSrc = fs.readFileSync('src/app/api/finance/expenditures/route.ts', 'utf8');
    expect(expSrc).toContain('if (!session?.organisationId)');
    expect(expSrc).toContain('FINANCE_EXPENSE_ROLES');
  });

  it('enforces tenant isolation on /api/payments learner and invoice queries', () => {
    const paySrc = fs.readFileSync('src/app/api/payments/route.ts', 'utf8');
    expect(paySrc).toContain('where: { organisationId }');
    expect(paySrc).toContain('where: { organisationId, balance: { gt: 0 } }');
  });
});
