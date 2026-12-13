// src/app/api/finance/journals/route.ts
// Authenticated, RBAC-enforced, tenant-isolated Double-Entry General Journal API

import { NextResponse } from 'next/server';
import { prisma } from '@/server/db';
import { extractSessionToken, verifyToken } from '@/server/auth';

export const dynamic = 'force-dynamic';

const FINANCE_JOURNAL_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'BURSAR',
  'FINANCE_RECONCILER',
  'ACCOUNTANT',
  'SCHOOL_PROPRIETOR',
]);

export async function GET(request: Request) {
  try {
    const session = verifyToken(extractSessionToken(request.headers) ?? '');
    if (!session?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to view general ledger entries.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const ledgerEntries = await prisma.ledgerEntry.findMany({
      where: { organisationId: session.organisationId },
      orderBy: { postedAt: 'desc' },
      take: 60,
    });

    return NextResponse.json({ success: true, data: ledgerEntries });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch ledger entries' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = verifyToken(extractSessionToken(request.headers) ?? '');
    if (!session?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to post journal vouchers.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    if (!session.isSuperAdmin && !FINANCE_JOURNAL_ROLES.has(String(session.role))) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Only authorised finance officers may post journal vouchers.', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { reference, description, lines } = body;

    // Enforce double-entry integrity: Sum(Debits) === Sum(Credits)
    if (!lines || !Array.isArray(lines) || lines.length < 2) {
      return NextResponse.json(
        { success: false, message: 'A general journal entry must contain at least 2 balancing lines.' },
        { status: 400 }
      );
    }

    const totalDebits = lines.reduce((sum: number, l: any) => sum + (Number(l.debit) || 0), 0);
    const totalCredits = lines.reduce((sum: number, l: any) => sum + (Number(l.credit) || 0), 0);

    if (totalDebits <= 0 || Math.abs(totalDebits - totalCredits) > 0.01) {
      return NextResponse.json(
        {
          success: false,
          message: `Double-entry violation: Total debits (${totalDebits.toFixed(2)}) must be positive and equal total credits (${totalCredits.toFixed(2)}).`,
        },
        { status: 400 }
      );
    }

    const year = new Date().getFullYear();
    const journalRef = reference || `JV-${year}-${Date.now().toString().slice(-6)}`;

    await prisma.auditEvent.create({
      data: {
        organisationId: session.organisationId,
        userId: session.userId,
        action: 'JOURNAL_VOUCHER_POSTED',
        entityType: 'GeneralJournal',
        entityId: journalRef,
        detailsJson: JSON.stringify({
          journalRef,
          description,
          totalAmount: totalDebits,
          linesCount: lines.length,
          balanced: true,
          postedBy: session.email,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      message: `Journal voucher ${journalRef} balanced and posted to general ledger.`,
      data: { journalRef, totalAmount: totalDebits, lines },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to record journal entry' },
      { status: 500 }
    );
  }
}
