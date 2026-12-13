// POST /api/academics/scores
// Authenticated, RBAC-enforced, tenant-isolated mark entry with bounds validation & published-result locking

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { extractSessionToken, verifyToken } from '@/server/auth';
import { AcademicService } from '@/server/services/academic.service';

const ALLOWED_SCORE_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'REGISTRAR',
  'EXAMINATIONS_OFFICER',
  'MODULE_COORDINATOR',
  'LECTURER',
  'TEACHER',
  'HEADTEACHER',
]);

const singleScoreSchema = z.object({
  registrationId: z.string().uuid(),
  continuousScore: z.coerce.number().min(0, 'CA score cannot be negative.').max(40, 'CA score cannot exceed 40.'),
  examScore: z.coerce.number().min(0, 'Exam score cannot be negative.').max(60, 'Exam score cannot exceed 60.'),
});

export async function POST(req: Request) {
  try {
    const actor = verifyToken(extractSessionToken(req.headers) ?? '');
    if (!actor?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to record academic scores.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    if (!actor.isSuperAdmin && !ALLOWED_SCORE_ROLES.has(String(actor.role))) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Only authorised teaching or examinations staff may enter scores.', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    const body = await req.json();
    const p = prisma as any;

    // Handle single CourseRegistration mark entry (CA 0-40 + Final Exam 0-60)
    if (body.registrationId) {
      const parsed = singleScoreSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, message: 'Invalid score values (CA must be 0–40, Exam must be 0–60).', issues: parsed.error.flatten() },
          { status: 400 }
        );
      }

      const { registrationId, continuousScore: ca, examScore: exam } = parsed.data;

      const existing = await p.courseRegistration.findFirst({
        where: {
          id: registrationId,
          learner: { organisationId: actor.organisationId },
        },
        include: {
          learner: { select: { id: true, studentNumber: true, firstName: true, lastName: true, organisationId: true } },
          courseModule: { include: { programme: true } },
        },
      });

      if (!existing) {
        return NextResponse.json(
          { success: false, message: 'Course registration not found in your institution.', code: 'NOT_FOUND' },
          { status: 404 }
        );
      }

      // Academic Integrity Gate: Approved/Published official results are immutable via direct score edit
      if (existing.status === 'APPROVED' || existing.status === 'PUBLISHED') {
        return NextResponse.json(
          {
            success: false,
            code: 'RESULT_LOCKED_PUBLISHED',
            message: `Cannot directly overwrite ${existing.status} result. Submit a formal Result Correction Request through the Academic Board.`,
          },
          { status: 409 }
        );
      }

      const total = Number((ca + exam).toFixed(2));
      let grade = 'F';
      if (total >= 75) grade = 'A+';
      else if (total >= 65) grade = 'A';
      else if (total >= 55) grade = 'B';
      else if (total >= 50) grade = 'C';
      else if (total >= 40) grade = 'D';

      const updated = await p.$transaction(async (tx: any) => {
        const rec = await tx.courseRegistration.update({
          where: { id: registrationId },
          data: {
            continuousScore: ca,
            examScore: exam,
            finalScore: total,
            finalGrade: grade,
            status: 'DRAFT',
            isModerated: false,
            isApproved: false,
          },
          include: {
            learner: { select: { id: true, studentNumber: true, firstName: true, lastName: true } },
            courseModule: { include: { programme: true } },
          },
        });

        await tx.auditEvent.create({
          data: {
            organisationId: actor.organisationId!,
            userId: actor.userId,
            action: 'ACADEMIC_SCORE_RECORDED',
            entityType: 'CourseRegistration',
            entityId: registrationId,
            detailsJson: JSON.stringify({
              studentNumber: rec.learner.studentNumber,
              moduleCode: rec.courseModule.code,
              continuousScore: ca,
              examScore: exam,
              finalScore: total,
              finalGrade: grade,
            }),
          },
        });

        return rec;
      });

      return NextResponse.json({
        success: true,
        message: `Updated scores for ${updated.learner.studentNumber} in ${updated.courseModule.code}: CA ${ca}/40, Exam ${exam}/60 -> Total ${total}% (${grade}).`,
        data: updated,
      });
    }

    // Class assessment batch entry
    const { assessmentId, scores } = body;
    if (!assessmentId || !scores || !Array.isArray(scores)) {
      return NextResponse.json(
        { success: false, message: 'registrationId OR (assessmentId and scores array) required.' },
        { status: 400 }
      );
    }

    const updated = await AcademicService.recordMarks(assessmentId, scores);
    return NextResponse.json({
      success: true,
      message: `Successfully recorded ${updated.length} assessment marks.`,
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || 'Unable to record scores.' }, { status: 400 });
  }
}
