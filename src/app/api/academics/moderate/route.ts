// POST /api/academics/moderate
// Examination Board Moderation & Release with Separation of Powers & Tenant Isolation

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { extractSessionToken, verifyToken } from '@/server/auth';

const moderateSchema = z.object({
  registrationIds: z.array(z.string().uuid()).min(1).max(500),
  toStatus: z.enum(['SUBMITTED', 'MODERATED', 'APPROVED', 'PUBLISHED', 'SUPERSEDED']),
  reason: z.string().trim().max(1000).optional(),
});

const SUBMIT_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'REGISTRAR',
  'EXAMINATIONS_OFFICER',
  'EXAM_BOARD_MEMBER',
  'MODULE_COORDINATOR',
  'LECTURER',
  'TEACHER',
]);

const BOARD_RELEASE_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'REGISTRAR',
  'EXAMINATIONS_OFFICER',
  'EXAM_BOARD_MEMBER',
]);

export async function POST(req: Request) {
  try {
    const actor = verifyToken(extractSessionToken(req.headers) ?? '');
    if (!actor?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to moderate examination results.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    const parsed = moderateSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: 'Invalid moderation payload.', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { registrationIds, toStatus, reason } = parsed.data;
    const roleStr = String(actor.role);

    // Separation of Powers: Only Examination Board / Registrar / Admin may moderate, approve, or publish
    const permitted =
      actor.isSuperAdmin ||
      (toStatus === 'SUBMITTED' ? SUBMIT_ROLES.has(roleStr) : BOARD_RELEASE_ROLES.has(roleStr));

    if (!permitted) {
      return NextResponse.json(
        {
          success: false,
          code: 'FORBIDDEN',
          message: `Forbidden: Role ${roleStr} cannot transition examination results to ${toStatus}.`,
        },
        { status: 403 }
      );
    }

    const p = prisma as any;
    const isModerated = ['MODERATED', 'APPROVED', 'PUBLISHED'].includes(toStatus);
    const isApproved = ['APPROVED', 'PUBLISHED'].includes(toStatus);

    // Strict tenant isolation: only update registrations belonging to actor.organisationId
    const tenantRecords = await p.courseRegistration.findMany({
      where: {
        id: { in: registrationIds },
        learner: { organisationId: actor.organisationId },
      },
      select: { id: true },
    });

    if (tenantRecords.length === 0) {
      return NextResponse.json(
        { success: false, message: 'No matching course registrations found in your institution.', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    const allowedIds = tenantRecords.map((r: any) => r.id);

    const updated = await p.$transaction(async (tx: any) => {
      const records = await tx.courseRegistration.updateMany({
        where: { id: { in: allowedIds } },
        data: {
          status: toStatus,
          isModerated,
          isApproved,
        },
      });

      const sample = await tx.courseRegistration.findFirst({
        where: { id: allowedIds[0] },
        include: { courseModule: true },
      });

      if (sample) {
        await tx.auditEvent.create({
          data: {
            organisationId: actor.organisationId!,
            userId: actor.userId,
            action: `EXAM_RESULTS_${toStatus}`,
            entityType: 'CourseRegistration',
            entityId: sample.id,
            detailsJson: JSON.stringify({
              count: records.count,
              toStatus,
              moduleCode: sample.courseModule.code,
              reason: reason || `Examination Board moderation to ${toStatus}.`,
              timestamp: new Date().toISOString(),
            }),
          },
        });
      }

      return tx.courseRegistration.findMany({
        where: { id: { in: allowedIds } },
        include: {
          learner: { select: { id: true, studentNumber: true, firstName: true, lastName: true } },
          courseModule: { include: { programme: true } },
        },
      });
    });

    return NextResponse.json({
      success: true,
      message: `Successfully advanced ${updated.length} result records to ${toStatus}.`,
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Moderation transition failed.' },
      { status: 500 }
    );
  }
}
