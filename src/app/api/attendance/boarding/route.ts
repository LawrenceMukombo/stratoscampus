// src/app/api/attendance/boarding/route.ts
// Authenticated, RBAC-enforced, tenant-isolated Residence Roll-Calls & Gate Pass (Exeat) API

import { NextResponse } from 'next/server';
import { prisma } from '@/server/db';
import { extractSessionToken, verifyToken } from '@/server/auth';

export const dynamic = 'force-dynamic';

const ALLOWED_BOARDING_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'REGISTRAR',
  'HEADTEACHER',
  'MATRON',
  'WARDEN',
  'SECURITY_OFFICER',
]);

export async function GET(req: Request) {
  try {
    const session = verifyToken(extractSessionToken(req.headers) ?? '');
    if (!session?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to view residence attendance.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const orgId = session.organisationId;

    const records = await prisma.moduleWorkspaceRecord.findMany({
      where: {
        organisationId: orgId,
        moduleSlug: { in: ['hostel_rollcall', 'hostel_exeat'] },
      },
      orderBy: { updatedAt: 'desc' },
      take: 100,
    });

    const rollCalls = records
      .filter((r) => r.moduleSlug === 'hostel_rollcall')
      .map((r) => {
        try {
          return { id: r.id, status: r.status, title: r.title, summary: r.summary, ...JSON.parse(r.metadataJson || '{}') };
        } catch {
          return { id: r.id, status: r.status, title: r.title, summary: r.summary };
        }
      });

    const exeats = records
      .filter((r) => r.moduleSlug === 'hostel_exeat')
      .map((r) => {
        try {
          return { id: r.id, status: r.status, title: r.title, summary: r.summary, ...JSON.parse(r.metadataJson || '{}') };
        } catch {
          return { id: r.id, status: r.status, title: r.title, summary: r.summary };
        }
      });

    const occupiedBedsCount = await prisma.hostelAllocation.count({
      where: {
        isApproved: true,
        learner: { organisationId: orgId },
      },
    });

    const activeExeats = exeats.filter((e: any) => e.securityGateStatus === 'DEPARTED');

    return NextResponse.json({
      success: true,
      data: {
        rollCalls,
        exeats,
        summary: {
          totalBoarders: occupiedBedsCount,
          activeExeatsCount: activeExeats.length,
          sickbayHeadcount: 0,
        },
      },
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const session = verifyToken(extractSessionToken(req.headers) ?? '');
    if (!session?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to record residence activity.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    if (!session.isSuperAdmin && !ALLOWED_BOARDING_ROLES.has(String(session.role))) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Only authorised residence or admin staff may manage roll calls and gate passes.', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    const orgId = session.organisationId;
    const body = await req.json();

    if (body.action === 'CREATE_EXEAT') {
      const passNumber = `EXT-${Date.now().toString().slice(-6)}`;
      const exeatMetadata = {
        passNumber,
        studentNumber: body.studentNumber || 'UNASSIGNED',
        studentName: body.studentName,
        hallName: body.hallName || 'On-Campus Residence',
        programme: body.programme || body.grade || 'Enrolled Programme',
        reason: body.reason || 'Authorised off-campus leave',
        destination: body.destination || 'Off-Campus',
        guardianName: body.guardianName,
        guardianPhone: body.guardianPhone,
        departTime: body.departTime || new Date().toISOString().replace('T', ' ').slice(0, 16),
        returnDeadline: body.returnDeadline,
        securityGateStatus: 'DEPARTED',
        approvedBy: `${session.firstName} ${session.lastName}`,
      };

      const record = await prisma.moduleWorkspaceRecord.create({
        data: {
          organisationId: orgId,
          moduleSlug: 'hostel_exeat',
          title: `Gate Pass: ${body.studentName} (${passNumber})`,
          status: 'DEPARTED',
          summary: `Residence gate pass for ${body.studentName}`,
          metadataJson: JSON.stringify(exeatMetadata),
        },
      });

      await prisma.auditEvent.create({
        data: {
          organisationId: orgId,
          userId: session.userId,
          action: 'RESIDENCE_EXEAT_ISSUED',
          entityType: 'ModuleWorkspaceRecord',
          entityId: record.id,
          detailsJson: JSON.stringify({ passNumber, studentName: body.studentName }),
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Residence security gate pass issued successfully.',
        data: { id: record.id, ...exeatMetadata },
      });
    }

    if (body.action === 'UPDATE_EXEAT_STATUS') {
      const { id, passNumber, status } = body;
      const record = id
        ? await prisma.moduleWorkspaceRecord.findFirst({ where: { id, organisationId: orgId } })
        : await prisma.moduleWorkspaceRecord.findFirst({
            where: {
              organisationId: orgId,
              moduleSlug: 'hostel_exeat',
              title: { contains: passNumber },
            },
          });

      if (record) {
        let meta = {};
        try {
          meta = JSON.parse(record.metadataJson || '{}');
        } catch {}

        const updated = await prisma.moduleWorkspaceRecord.update({
          where: { id: record.id },
          data: {
            status: status || 'RETURNED_ON_TIME',
            metadataJson: JSON.stringify({ ...meta, securityGateStatus: status || 'RETURNED_ON_TIME' }),
          },
        });

        return NextResponse.json({
          success: true,
          message: `Gate status updated to ${status || 'RETURNED_ON_TIME'}.`,
          data: updated,
        });
      }
      return NextResponse.json({ success: false, message: 'Exeat record not found.' }, { status: 404 });
    }

    if (body.action === 'RECORD_ROLLCALL') {
      const rollCallMetadata = {
        hallName: body.hallName || 'On-Campus Residence',
        callType: body.callType || 'EVENING_CHECK',
        callTypeLabel: body.callTypeLabel || 'Evening Residence Roll-Call Check',
        scheduledTime: body.scheduledTime || '21:00',
        date: body.date || new Date().toISOString().split('T')[0],
        totalBoarders: Number(body.totalBoarders) || 0,
        present: Number(body.present) || 0,
        sickbay: Number(body.sickbay) || 0,
        authorizedExeat: Number(body.authorizedExeat) || 0,
        unaccounted: Number(body.unaccounted) || 0,
        wardenInCharge: body.wardenInCharge || `${session.firstName} ${session.lastName}`,
      };

      const record = await prisma.moduleWorkspaceRecord.create({
        data: {
          organisationId: orgId,
          moduleSlug: 'hostel_rollcall',
          title: `Roll-Call: ${rollCallMetadata.hallName} (${rollCallMetadata.date}) [${Date.now()}]`,
          status: rollCallMetadata.unaccounted > 0 ? 'DISCREPANCY_FLAGGED' : 'ALL_ACCOUNTED',
          summary: `Residence roll-call check for ${rollCallMetadata.hallName}`,
          metadataJson: JSON.stringify(rollCallMetadata),
        },
      });

      return NextResponse.json({
        success: true,
        message: 'Residence roll-call check logged successfully.',
        data: { id: record.id, ...rollCallMetadata },
      });
    }

    return NextResponse.json({ success: false, message: 'Invalid action provided.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message }, { status: 500 });
  }
}
