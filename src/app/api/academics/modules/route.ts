// POST /api/academics/modules
// Authenticated, RBAC-enforced, tenant-isolated Course Module syllabus upsert

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { extractSessionToken, verifyToken } from '@/server/auth';

const moduleSchema = z.object({
  programmeId: z.string().uuid(),
  code: z.string().trim().min(2).max(20),
  name: z.string().trim().min(3).max(120),
  creditUnits: z.number().int().min(1).max(30).default(4),
  semesterNumber: z.number().int().min(1).max(8).default(1),
  theoryHours: z.number().int().min(0).default(45),
  practicalHours: z.number().int().min(0).default(60),
  isClinical: z.boolean().default(false),
});

const ALLOWED_MODULE_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'REGISTRAR',
  'MODULE_COORDINATOR',
  'EXAMINATIONS_OFFICER',
  'HEADTEACHER',
]);

export async function POST(req: Request) {
  try {
    const actor = verifyToken(extractSessionToken(req.headers) ?? '');
    if (!actor?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to manage curriculum modules.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    if (!actor.isSuperAdmin && !ALLOWED_MODULE_ROLES.has(String(actor.role))) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Only authorised academic administrators may manage course modules.', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    const p = prisma as any;
    const parsed = moduleSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: 'Invalid module syllabus details.', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { programmeId, code, name, creditUnits, semesterNumber, theoryHours, practicalHours, isClinical } =
      parsed.data;

    // Verify programme belongs to caller's organisation
    const programme = await p.programme.findFirst({
      where: { id: programmeId, organisationId: actor.organisationId },
      select: { id: true, name: true },
    });

    if (!programme) {
      return NextResponse.json(
        { success: false, message: 'Programme not found in your institution.', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    const created = await p.courseModule.upsert({
      where: {
        programmeId_code: { programmeId, code },
      },
      update: { name, creditUnits, semesterNumber, theoryHours, practicalHours, isClinical },
      create: { programmeId, code, name, creditUnits, semesterNumber, theoryHours, practicalHours, isClinical },
      include: { programme: true },
    });

    await p.auditEvent.create({
      data: {
        organisationId: actor.organisationId,
        userId: actor.userId,
        action: 'COURSE_MODULE_SAVED',
        entityType: 'CourseModule',
        entityId: created.id,
        detailsJson: JSON.stringify({ code, name, programme: created.programme?.name }),
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: `Course module ${code}: ${name} saved successfully.`,
        data: created,
      },
      { status: 201 }
    );
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: error.message || 'Unable to save course module.' },
      { status: 500 }
    );
  }
}
