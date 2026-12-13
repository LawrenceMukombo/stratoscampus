// src/app/api/admissions/[id]/verify-doc/route.ts
// Authenticated, RBAC-enforced, tenant-isolated document verification with full audit persistence

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';
import { extractSessionToken, verifyToken } from '@/server/auth';
import { logAuditEvent } from '@/server/audit';

const verifyDocSchema = z.object({
  docName: z.string().trim().min(1).max(260),
  isVerified: z.boolean().default(true),
  notes: z.string().trim().max(1000).optional(),
});

const ALLOWED_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'ADMISSIONS_OFFICER',
  'ADMISSIONS_COMMITTEE',
  'REGISTRAR',
]);

export async function POST(req: Request, { params }: { params: { id: string } }) {
  try {
    const token = extractSessionToken(req.headers);
    const session = token ? verifyToken(token) : null;
    if (!session?.organisationId) {
      return NextResponse.json(
        { success: false, message: 'Authentication required to verify admission documents.', code: 'UNAUTHORIZED' },
        { status: 401 }
      );
    }

    if (!session.isSuperAdmin && !ALLOWED_ROLES.has(String(session.role))) {
      return NextResponse.json(
        { success: false, message: 'Forbidden: Only authorised Admissions staff may verify documents.', code: 'FORBIDDEN' },
        { status: 403 }
      );
    }

    const parsed = verifyDocSchema.safeParse(await req.json());
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, message: 'Invalid document verification payload.', issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { docName, isVerified, notes } = parsed.data;
    const p = prisma as any;

    const application = await p.admissionApplication.findFirst({
      where: { id: params.id, organisationId: session.organisationId },
      include: { statusHistory: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });

    if (!application) {
      return NextResponse.json(
        { success: false, message: 'Application not found in your institution.', code: 'NOT_FOUND' },
        { status: 404 }
      );
    }

    // Persist document verification state into metadata history (append-only, non-destructive)
    let prevMeta: any = {};
    if (application.statusHistory?.[0]?.metadataJson) {
      try {
        prevMeta = JSON.parse(application.statusHistory[0].metadataJson);
      } catch {}
    }

    const docs = Array.isArray(prevMeta.documents) ? [...prevMeta.documents] : [];
    const docIdx = docs.findIndex((d: any) => d?.name === docName);
    const verificationEntry = {
      verified: isVerified,
      verifiedBy: session.email,
      verifiedAt: new Date().toISOString(),
      verificationNotes: notes || (isVerified ? 'Verified by Admissions Registry.' : 'Flagged for re-upload.'),
    };

    if (docIdx >= 0) {
      docs[docIdx] = { ...docs[docIdx], ...verificationEntry };
    } else {
      docs.push({ name: docName, ...verificationEntry });
    }

    await p.admissionStatusHistory.create({
      data: {
        organisationId: application.organisationId,
        applicationId: application.id,
        toStatus: application.status,
        changedByUserId: session.userId,
        reason: isVerified
          ? `Document "${docName}" verified by ${session.role}.`
          : `Document "${docName}" flagged for review: ${notes || 'Re-upload required.'}`,
        metadataJson: JSON.stringify({ ...prevMeta, documents: docs }),
      },
    });

    await logAuditEvent({
      organisationId: application.organisationId,
      userId: session.userId,
      action: isVerified ? 'ADMISSION_DOC_VERIFIED' : 'ADMISSION_DOC_FLAGGED',
      entityType: 'AdmissionDocument',
      entityId: application.id,
      details: {
        applicationNumber: application.applicationNumber,
        candidateName: `${application.firstName} ${application.lastName}`,
        documentName: docName,
        isVerified,
        notes: verificationEntry.verificationNotes,
      },
      req,
    });

    return NextResponse.json({
      success: true,
      message: isVerified
        ? `Document "${docName}" verified and recorded by Admissions Registry.`
        : `Document "${docName}" flagged for candidate review.`,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, message: 'Unable to record document verification.', code: 'VERIFY_DOC_ERROR' },
      { status: 500 }
    );
  }
}
