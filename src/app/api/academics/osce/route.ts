// POST /api/academics/osce
// Authenticated, RBAC-enforced, tenant-isolated Practical / OSCE Station Assessment Scoring

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { extractSessionToken, verifyToken } from '@/server/auth';

const osceSchema = z.object({
  stationId: z.string().uuid(),
  learnerId: z.string().uuid(),
  examinerName: z.string().trim().min(2).max(120),
  scoreObtained: z.number().min(0).max(100),
  isPassed: z.boolean(),
  feedback: z.string().trim().max(1000).optional(),
});

const ALLOWED_ASSESSOR_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'CLINICAL_SUPERVISOR',
  'LECTURER',
  'MODULE_COORDINATOR',
  'EXAMINATIONS_OFFICER',
  'TEACHER',
]);

export async function POST(req: Request) {
  try {
    const actor = verifyToken(extractSessionToken(req.headers) ?? '');
    if (!actor?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to record practical assessment scores.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    if (!actor.isSuperAdmin && !ALLOWED_ASSESSOR_ROLES.has(String(actor.role))) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Only authorised assessors/trainers may score practical stations.', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    const p = prisma as any;
    const parsed = osceSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: 'Invalid practical assessment scoring payload.', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { stationId, learnerId, examinerName, scoreObtained, isPassed, feedback } = parsed.data;

    // Verify both station and learner belong to the caller's organisation
    const [station, learner] = await Promise.all([
      p.osceStation.findFirst({
        where: { id: stationId, courseModule: { programme: { organisationId: actor.organisationId } } },
        include: { courseModule: { include: { programme: true } } },
      }),
      p.learner.findFirst({
        where: { id: learnerId, organisationId: actor.organisationId },
        select: { id: true, studentNumber: true },
      }),
    ]);

    if (!station || !learner) {
      return NextResponse.json(
        { success: false, message: 'Assessment station or learner not found in your institution.', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    const result = await p.$transaction(async (tx: any) => {
      const record = await tx.osceResult.upsert({
        where: { stationId_learnerId: { stationId, learnerId } },
        update: {
          examinerId: examinerName,
          scoreObtained,
          isPassed,
          feedback: feedback || null,
          evaluatedAt: new Date(),
        },
        create: {
          stationId,
          learnerId,
          examinerId: examinerName,
          scoreObtained,
          isPassed,
          feedback: feedback || null,
          evaluatedAt: new Date(),
        },
        include: {
          station: true,
          learner: { select: { id: true, studentNumber: true, firstName: true, lastName: true } },
        },
      });

      await tx.auditEvent.create({
        data: {
          organisationId: actor.organisationId!,
          userId: actor.userId,
          action: 'PRACTICAL_STATION_SCORED',
          entityType: 'OsceResult',
          entityId: record.id,
          detailsJson: JSON.stringify({
            stationNumber: station.stationNumber,
            stationTitle: station.title,
            learnerId,
            score: scoreObtained,
            isPassed,
            examiner: examinerName,
          }),
        },
      });

      return record;
    });

    return NextResponse.json({
      success: true,
      message: 'Practical assessment station result recorded and signed successfully.',
      data: result,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Unable to record practical assessment score.' },
      { status: 500 }
    );
  }
}
