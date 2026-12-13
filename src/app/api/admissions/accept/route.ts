// src/app/api/admissions/accept/route.ts
// Candidate Offer Acceptance with Strict Identity Verification & Finance Separation of Powers

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';

const acceptSchema = z.object({
  applicationNumber: z.string().trim().min(3).max(64),
  nrcOrEmail: z.string().trim().min(4).max(160),
  paymentReference: z.string().trim().min(3).max(120),
  paymentMethod: z.string().trim().min(2).max(60).default('MOBILE_MONEY'),
  amountPaid: z.number().positive().max(10_000_000),
  payerPhone: z.string().trim().max(40).optional(),
  remarks: z.string().trim().max(500).optional(),
});

function normalizeId(value?: string | null): string {
  return (value || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON request payload.' }, { status: 400 });
  }

  const parsed = acceptSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: 'Please provide valid acceptance and payment details.',
        issues: parsed.error.flatten(),
      },
      { status: 400 }
    );
  }

  const { applicationNumber, nrcOrEmail, paymentReference, paymentMethod, amountPaid, payerPhone, remarks } =
    parsed.data;
  const p = prisma as any;

  const app = await p.admissionApplication.findFirst({
    where: {
      applicationNumber: { equals: applicationNumber, mode: 'insensitive' },
    },
    include: {
      statusHistory: { orderBy: { createdAt: 'desc' } },
    },
  });

  if (!app) {
    return NextResponse.json({ success: false, message: 'Application not found.' }, { status: 404 });
  }

  // Parse existing metadata
  let prevMeta: any = {};
  const latestHistory = app.statusHistory.find((h: any) => h.metadataJson);
  if (latestHistory?.metadataJson) {
    try {
      prevMeta = JSON.parse(latestHistory.metadataJson);
    } catch {}
  }

  // Strictly verify candidate identity (exact match on email, phone, or national ID)
  const cleanIdentity = nrcOrEmail.toLowerCase().trim();
  const normIdentity = normalizeId(nrcOrEmail);
  const emailMatch = Boolean(app.email && app.email.toLowerCase().trim() === cleanIdentity);
  const phoneMatch = Boolean(app.phone && normalizeId(app.phone) === normIdentity && normIdentity.length >= 7);
  const nrcMatch = Boolean(prevMeta.nrc && normalizeId(prevMeta.nrc) === normIdentity && normIdentity.length >= 5);

  if (!emailMatch && !phoneMatch && !nrcMatch) {
    return NextResponse.json(
      {
        success: false,
        message: 'Identity verification failed: email, phone, or national ID does not match this application.',
        code: 'IDENTITY_MISMATCH',
      },
      { status: 403 }
    );
  }

  if (app.status !== 'OFFERED') {
    return NextResponse.json(
      {
        success: false,
        message: `Cannot accept offer in state "${app.status}". A provisional offer must be active.`,
      },
      { status: 409 }
    );
  }

  // Separation of Powers: Candidate-submitted payment references are marked PENDING until Finance verifies them
  const acceptancePayload = {
    ...prevMeta,
    acceptedAt: new Date().toISOString(),
    paymentConfirmation: {
      reference: paymentReference,
      method: paymentMethod,
      amount: amountPaid,
      amountZMW: amountPaid,
      payerPhone: payerPhone || app.phone,
      recordedAt: new Date().toISOString(),
      verified: false,
      verificationStatus: 'PENDING_FINANCE_VERIFICATION',
    },
    acceptanceNotes:
      remarks || 'Candidate confirmed acceptance of provisional admission offer and submitted payment reference.',
  };

  const updated = await p.$transaction(async (tx: any) => {
    const updatedApp = await tx.admissionApplication.update({
      where: { id: app.id },
      data: { status: 'ACCEPTED' },
    });

    await tx.admissionStatusHistory.create({
      data: {
        organisationId: app.organisationId,
        applicationId: app.id,
        toStatus: 'ACCEPTED',
        reason: `Provisional offer accepted by candidate. Payment reference ${paymentReference} (${amountPaid.toFixed(2)} via ${paymentMethod}) submitted for Finance verification.`,
        metadataJson: JSON.stringify(acceptancePayload),
      },
    });

    await tx.auditEvent.create({
      data: {
        organisationId: app.organisationId,
        action: 'ADMISSION_OFFER_ACCEPTED_PENDING_FINANCE_CHECK',
        entityType: 'AdmissionApplication',
        entityId: app.id,
        detailsJson: JSON.stringify({
          applicationNumber: app.applicationNumber,
          amount: amountPaid,
          reference: paymentReference,
          method: paymentMethod,
          verificationStatus: 'PENDING_FINANCE_VERIFICATION',
        }),
      },
    });

    return updatedApp;
  });

  return NextResponse.json({
    success: true,
    data: updated,
    message: `Offer acceptance submitted! Payment reference ${paymentReference} (${amountPaid.toFixed(2)}) has been queued for Finance verification prior to final enrolment.`,
  });
}
