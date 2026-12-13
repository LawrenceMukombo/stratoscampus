// src/app/api/attendance/route.ts
// Authenticated, RBAC-enforced, tenant-isolated Attendance Register API

import { NextResponse } from 'next/server';
import { AttendanceStatus } from '@prisma/client';
import { prisma } from '@/server/db';
import { extractSessionToken, verifyToken } from '@/server/auth';
import { AttendanceService } from '@/server/services/attendance.service';

export const dynamic = 'force-dynamic';

const ALLOWED_ATTENDANCE_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'REGISTRAR',
  'HEADTEACHER',
  'LECTURER',
  'MODULE_COORDINATOR',
  'CLINICAL_SUPERVISOR',
  'TEACHER',
]);

export async function GET(request: Request) {
  try {
    const actor = verifyToken(extractSessionToken(request.headers) ?? '');
    if (!actor?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to view attendance registers.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');

    const sessions = await prisma.attendanceSession.findMany({
      where: {
        class: { campus: { organisationId: actor.organisationId } },
        ...(classId ? { classId } : {}),
      },
      include: {
        class: true,
        records: {
          include: {
            learner: {
              select: {
                id: true,
                studentNumber: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { date: 'desc' },
      take: 25,
    });

    const learners = await prisma.learner.findMany({
      where: { organisationId: actor.organisationId },
      select: {
        id: true,
        studentNumber: true,
        firstName: true,
        lastName: true,
        currentClassId: true,
      },
      orderBy: { studentNumber: 'asc' },
    });

    return NextResponse.json({
      success: true,
      data: { sessions, learners },
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to fetch attendance data' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const actor = verifyToken(extractSessionToken(request.headers) ?? '');
    if (!actor?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to submit attendance registers.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    if (!actor.isSuperAdmin && !ALLOWED_ATTENDANCE_ROLES.has(String(actor.role))) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Only authorised instructors or administrators may record attendance.', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { classId, termId, date, records, sessionType, venue, topic } = body;

    if (!records || !Array.isArray(records) || records.length === 0) {
      return NextResponse.json(
        { success: false, message: 'Invalid attendance records payload (non-empty records array required).' },
        { status: 400 }
      );
    }

    // Enforce future date blocking
    const targetDate = new Date(date || new Date().toISOString());
    if (Number.isNaN(targetDate.getTime())) {
      return NextResponse.json({ success: false, message: 'Invalid attendance date.' }, { status: 400 });
    }
    const now = new Date();
    const endOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    if (targetDate > endOfToday) {
      return NextResponse.json(
        {
          success: false,
          message: 'Future dates are blocked. Attendance registers cannot be recorded for upcoming dates.',
        },
        { status: 400 }
      );
    }

    // Tenant-scoped class & term resolution
    let targetClassId = classId;
    if (targetClassId) {
      const cls = await prisma.class.findFirst({
        where: { id: targetClassId, campus: { organisationId: actor.organisationId } },
        select: { id: true },
      });
      if (!cls) {
        return NextResponse.json({ success: false, message: 'Class not found in your institution.' }, { status: 404 });
      }
    } else {
      const cls = await prisma.class.findFirst({
        where: { campus: { organisationId: actor.organisationId } },
        select: { id: true },
      });
      targetClassId = cls?.id;
    }

    let targetTermId = termId;
    if (!targetTermId) {
      const term = await prisma.term.findFirst({
        where: { academicYear: { organisationId: actor.organisationId } },
        orderBy: { startDate: 'desc' },
        select: { id: true },
      });
      targetTermId = term?.id;
    }

    if (!targetClassId || !targetTermId) {
      return NextResponse.json(
        { success: false, message: 'No active academic class or term configured for your institution.' },
        { status: 400 }
      );
    }

    const session = await AttendanceService.submitRegister({
      classId: targetClassId,
      termId: targetTermId,
      date: date || new Date().toISOString(),
      takenById: actor.userId,
      records: records.map((r: any) => ({
        learnerId: r.learnerId,
        status: (r.status as AttendanceStatus) || AttendanceStatus.PRESENT,
        arrivalMinutesLate: r.arrivalMinutesLate ? Number(r.arrivalMinutesLate) : undefined,
        remarks: r.remarks || (sessionType ? `[${sessionType}] ${topic || ''}` : undefined),
      })),
    });

    await prisma.auditEvent.create({
      data: {
        organisationId: actor.organisationId,
        userId: actor.userId,
        action: 'ATTENDANCE_REGISTER_SUBMITTED',
        entityType: 'AttendanceSession',
        entityId: session.id,
        detailsJson: JSON.stringify({
          sessionType: sessionType || 'LECTURE',
          venue: venue || 'Main Training Centre',
          totalLearners: records.length,
          presentCount: records.filter((r: any) => r.status === 'PRESENT').length,
        }),
      },
    });

    return NextResponse.json({
      success: true,
      message: 'Attendance register submitted and synced successfully.',
      data: session,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Failed to submit attendance register' },
      { status: 500 }
    );
  }
}
