// src/app/api/admissions/track/route.ts
// Secure Candidate Application Tracker (Exact-Match Only, Indexed DB Query, Zero PII Substring Leak)

import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/server/db';

const trackSchema = z.object({
  applicationNumber: z.string().trim().max(64).optional(),
  nrcOrEmail: z.string().trim().min(5, 'Enter a full email address, phone number, national ID, or application number.').max(160),
});

function normalizeId(s?: string | null): string {
  return (s || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
}

function extractLatestMetadata(statusHistory: any[]): any {
  const latestWithMeta = (statusHistory || []).find((h: any) => h.metadataJson);
  if (!latestWithMeta?.metadataJson) return {};
  try {
    return JSON.parse(latestWithMeta.metadataJson);
  } catch {
    return {};
  }
}

function matchesExactIdentity(app: any, cleanInput: string, normalizedClean: string): boolean {
  if (app.email && app.email.toLowerCase().trim() === cleanInput) return true;
  if (app.phone && normalizedClean.length >= 7 && normalizeId(app.phone) === normalizedClean) return true;
  if (app.applicationNumber && app.applicationNumber.toLowerCase().trim() === cleanInput) return true;

  for (const h of app.statusHistory || []) {
    if (h.metadataJson) {
      try {
        const meta = JSON.parse(h.metadataJson);
        if (meta.nrc && normalizedClean.length >= 5 && normalizeId(meta.nrc) === normalizedClean) return true;
        if (meta.phone && normalizedClean.length >= 7 && normalizeId(meta.phone) === normalizedClean) return true;
      } catch {}
    }
  }
  return false;
}

function sanitizeApplicationResponse(app: any) {
  const metadata = extractLatestMetadata(app.statusHistory);
  return {
    id: app.id,
    applicationNumber: app.applicationNumber,
    firstName: app.firstName,
    middleName: app.middleName,
    lastName: app.lastName,
    email: app.email,
    phone: app.phone,
    programmeChoice: app.programmeChoice,
    intakeLabel: app.intakeLabel,
    status: app.status,
    dateOfBirth: app.dateOfBirth,
    submittedAt: app.submittedAt,
    decisionAt: app.decisionAt,
    enrolledLearner: app.enrolledLearner,
    metadata: {
      accommodation: metadata.accommodation,
      sponsor: metadata.sponsor,
      paymentConfirmation: metadata.paymentConfirmation,
      documents: Array.isArray(metadata.documents)
        ? metadata.documents.map((d: any) => ({
            name: d.name,
            category: d.category,
            verified: Boolean(d.verified),
          }))
        : [],
    },
    statusHistory: (app.statusHistory || []).map((h: any) => ({
      id: h.id,
      toStatus: h.toStatus,
      reason: h.reason,
      createdAt: h.createdAt,
    })),
  };
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, message: 'Invalid JSON request payload.' }, { status: 400 });
  }

  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        message: 'Please provide your full Email, Phone Number, National ID, or Application Number.',
      },
      { status: 400 }
    );
  }

  const { applicationNumber, nrcOrEmail } = parsed.data;
  const p = prisma as any;
  const cleanInput = nrcOrEmail.toLowerCase().trim();
  const normalizedClean = normalizeId(cleanInput);

  // Mode 1: Explicit applicationNumber + secondary identity verification (recommended)
  if (applicationNumber && applicationNumber.trim()) {
    const app = await p.admissionApplication.findFirst({
      where: {
        applicationNumber: { equals: applicationNumber.trim(), mode: 'insensitive' },
      },
      include: {
        enrolledLearner: { select: { studentNumber: true } },
        statusHistory: { orderBy: { createdAt: 'desc' } },
      },
    });

    if (!app) {
      return NextResponse.json(
        { success: false, message: 'No application found with the provided Application Number.' },
        { status: 404 }
      );
    }

    if (!matchesExactIdentity(app, cleanInput, normalizedClean)) {
      return NextResponse.json(
        { success: false, message: 'Verification failed: Email, Phone, or National ID does not match our records.' },
        { status: 403 }
      );
    }

    return NextResponse.json({ success: true, data: sanitizeApplicationResponse(app) });
  }

  // Mode 2: Exact indexed lookup by Email, Phone, or Application Number (no full-table scan!)
  const directMatch = await p.admissionApplication.findFirst({
    where: {
      OR: [
        { email: { equals: cleanInput, mode: 'insensitive' } },
        { applicationNumber: { equals: nrcOrEmail.trim(), mode: 'insensitive' } },
        { phone: { equals: nrcOrEmail.trim(), mode: 'insensitive' } },
      ],
    },
    include: {
      enrolledLearner: { select: { studentNumber: true } },
      statusHistory: { orderBy: { createdAt: 'desc' } },
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!directMatch) {
    return NextResponse.json(
      {
        success: false,
        message: 'No candidate profile found matching those exact details. Please verify your Email or Application Number.',
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    data: sanitizeApplicationResponse(directMatch),
  });
}
