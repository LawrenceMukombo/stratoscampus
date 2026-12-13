// src/app/api/finance/reports/route.ts — Pure Database-Backed Financial Reports API
import { NextResponse } from 'next/server';
import { FinanceService } from '@/server/services/finance.service';
import { prisma } from '@/server/db';
import { extractSessionToken, verifyToken } from '@/server/auth';

export const dynamic = 'force-dynamic';

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const orgCode = searchParams.get('orgCode');

    const token = extractSessionToken(req.headers);
    const session = token ? verifyToken(token) : null;

    if (!session?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to view financial reports.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const orgId = session.organisationId;

    const reports = await FinanceService.getFinancialReports(orgId);
    return NextResponse.json({ success: true, data: reports });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Error generating financial reports' },
      { status: 500 }
    );
  }
}
