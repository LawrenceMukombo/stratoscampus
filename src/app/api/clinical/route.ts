// src/app/api/clinical/route.ts
// Authenticated, RBAC-enforced, tenant-isolated Workshops, Practicals & Placements API
// Enforces Separation of Powers (learners cannot self-sign logbooks) & De-Identified PII/PHI Guard

import { NextRequest, NextResponse } from 'next/server';
import { extractSessionToken, verifyToken } from '@/server/auth';
import { ClinicalService } from '@/server/clinical/clinical.service';
import { assertNoPatientIdentifiers, ClinicalPrivacyError } from '@/server/clinical/logbookPrivacy';
import { prisma } from '@/server/db';

const ADMIN_PLACEMENT_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'REGISTRAR',
  'HEADTEACHER',
  'MODULE_COORDINATOR',
  'CLINICAL_SUPERVISOR',
  'LECTURER',
]);

const SUPERVISOR_SIGNOFF_ROLES = new Set([
  'PLATFORM_SUPER_ADMIN',
  'INSTITUTION_ADMIN',
  'CLINICAL_SUPERVISOR',
  'MODULE_COORDINATOR',
  'LECTURER',
  'EXAMINATIONS_OFFICER',
  'TEACHER',
]);

export async function GET(req: NextRequest) {
  const token = extractSessionToken(req.headers);
  const session = token ? verifyToken(token) : null;
  if (!session?.organisationId) {
    return NextResponse.json(
      { success: false, message: 'Authentication required to access practicals and placements.', code: 'UNAUTHORIZED' },
      { status: 401 }
    );
  }

  const orgId = session.organisationId;
  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type') || 'sites';
  const learnerId = searchParams.get('learnerId');
  const clinicalSiteId = searchParams.get('clinicalSiteId');
  const status = searchParams.get('status');

  try {
    if (type === 'sites') {
      const sites = await ClinicalService.listSites(orgId);
      return NextResponse.json({ success: true, data: sites });
    }

    if (type === 'supervisors') {
      const supervisors = await ClinicalService.listSupervisors(orgId, clinicalSiteId || undefined);
      return NextResponse.json({ success: true, data: supervisors });
    }

    if (type === 'placements') {
      const placements = await ClinicalService.listPlacements(orgId, {
        learnerId: learnerId || undefined,
        clinicalSiteId: clinicalSiteId || undefined,
        status: (status as any) || undefined,
      });
      return NextResponse.json({ success: true, data: placements });
    }

    if (type === 'logbooks') {
      const entries = await (prisma as any).clinicalLogbookEntry.findMany({
        where: {
          learner: { organisationId: orgId },
          ...(learnerId ? { learnerId } : {}),
        },
        include: {
          learner: { select: { id: true, studentNumber: true, firstName: true, lastName: true } },
          placement: { include: { clinicalSite: true } },
          supervisor: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });
      return NextResponse.json({ success: true, data: entries });
    }

    if (type === 'readiness' && learnerId) {
      const learner = await prisma.learner.findFirst({
        where: { id: learnerId, organisationId: orgId },
        select: { id: true },
      });
      if (!learner) {
        return NextResponse.json({ success: false, message: 'Learner not found in your institution.' }, { status: 404 });
      }
      const readiness = await ClinicalService.getClinicalReadiness(learnerId);
      return NextResponse.json({ success: true, data: readiness });
    }

    return NextResponse.json({ success: false, message: 'Invalid type parameter.' }, { status: 400 });
  } catch (error: any) {
    return NextResponse.json({ success: false, message: error.message || 'Failed to load practicals data.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const token = extractSessionToken(req.headers);
  const session = token ? verifyToken(token) : null;
  if (!session?.organisationId) {
    return NextResponse.json(
      { success: false, message: 'Authentication required to manage practicals and placements.', code: 'UNAUTHORIZED' },
      { status: 401 }
    );
  }

  const orgId = session.organisationId;
  const roleStr = String(session.role);
  const body = await req.json();
  const action = body.action;

  try {
    if (action === 'create_site') {
      if (!session.isSuperAdmin && !ADMIN_PLACEMENT_ROLES.has(roleStr)) {
        return NextResponse.json({ success: false, message: 'Forbidden: Only authorised coordinators/admins may register partner sites.' }, { status: 403 });
      }
      const site = await ClinicalService.createSite({
        organisationId: orgId,
        code: body.code,
        name: body.name,
        siteType: body.siteType,
        location: body.location,
        province: body.province,
        contactPerson: body.contactPerson,
        contactPhone: body.contactPhone,
        capacityStudents: body.capacityStudents,
        mouValidUntil: body.mouValidUntil ? new Date(body.mouValidUntil) : undefined,
      });
      await prisma.auditEvent.create({
        data: {
          organisationId: orgId,
          userId: session.userId,
          action: 'PRACTICAL_SITE_CREATED',
          entityType: 'ClinicalSite',
          entityId: site.id,
          detailsJson: JSON.stringify({ code: body.code, name: body.name }),
        },
      });
      return NextResponse.json({ success: true, data: site });
    }

    if (action === 'create_supervisor') {
      if (!session.isSuperAdmin && !ADMIN_PLACEMENT_ROLES.has(roleStr)) {
        return NextResponse.json({ success: false, message: 'Forbidden: Only authorised coordinators/admins may register supervisors.' }, { status: 403 });
      }
      const supervisor = await ClinicalService.createSupervisor({
        organisationId: orgId,
        clinicalSiteId: body.clinicalSiteId,
        fullName: body.fullName,
        profession: body.profession,
        councilRegNumber: body.councilRegNumber,
        phone: body.phone,
        email: body.email,
      });
      return NextResponse.json({ success: true, data: supervisor });
    }

    if (action === 'create_placement') {
      if (!session.isSuperAdmin && !ADMIN_PLACEMENT_ROLES.has(roleStr)) {
        return NextResponse.json({ success: false, message: 'Forbidden: Only authorised coordinators/admins may assign placements.' }, { status: 403 });
      }
      const placement = await ClinicalService.createPlacement({
        organisationId: orgId,
        learnerId: body.learnerId,
        clinicalSiteId: body.clinicalSiteId,
        wardOrDept: body.wardOrDept,
        startDate: new Date(body.startDate),
        endDate: new Date(body.endDate),
        totalHoursTarget: body.totalHoursTarget,
      });
      await prisma.auditEvent.create({
        data: {
          organisationId: orgId,
          userId: session.userId,
          action: 'PRACTICAL_PLACEMENT_CREATED',
          entityType: 'ClinicalPlacement',
          entityId: placement.id,
          detailsJson: JSON.stringify({ learnerId: body.learnerId, siteId: body.clinicalSiteId }),
        },
      });
      return NextResponse.json({ success: true, data: placement });
    }

    if (action === 'submit_logbook') {
      // Enforce de-identified privacy gate on all logbook text inputs
      assertNoPatientIdentifiers(body.caseSummaryDeidentified);
      assertNoPatientIdentifiers(body.reflection);

      const entry = await ClinicalService.submitLogbookEntry({
        learnerId: body.learnerId,
        placementId: body.placementId,
        rotationId: body.rotationId,
        procedureCategory: body.procedureCategory,
        caseCategory: body.caseCategory,
        activityCode: body.activityCode,
        hoursCompleted: body.hoursCompleted,
        caseSummaryDeidentified: body.caseSummaryDeidentified,
        competencySelfRating: body.competencySelfRating,
        reflection: body.reflection,
      });
      return NextResponse.json({ success: true, data: entry });
    }

    if (action === 'sign_logbook') {
      // Separation of Powers: Only authorised supervisors/trainers may validate & sign logbooks
      if (!session.isSuperAdmin && !SUPERVISOR_SIGNOFF_ROLES.has(roleStr)) {
        return NextResponse.json(
          { success: false, code: 'FORBIDDEN', message: 'Forbidden: Only authorised practical supervisors or trainers may sign off logbook entries.' },
          { status: 403 }
        );
      }
      const signed = await ClinicalService.signLogbookEntry({
        logbookEntryId: body.logbookEntryId,
        supervisorId: body.supervisorId,
        supervisorFeedback: body.supervisorFeedback,
      });
      await prisma.auditEvent.create({
        data: {
          organisationId: orgId,
          userId: session.userId,
          action: 'PRACTICAL_LOGBOOK_SIGNED',
          entityType: 'ClinicalLogbookEntry',
          entityId: body.logbookEntryId,
          detailsJson: JSON.stringify({ supervisorId: body.supervisorId }),
        },
      });
      return NextResponse.json({ success: true, data: signed });
    }

    if (action === 'record_competency') {
      if (!session.isSuperAdmin && !SUPERVISOR_SIGNOFF_ROLES.has(roleStr)) {
        return NextResponse.json(
          { success: false, code: 'FORBIDDEN', message: 'Forbidden: Only authorised assessors or supervisors may certify practical competencies.' },
          { status: 403 }
        );
      }
      const assessment = await ClinicalService.recordCompetencyAssessment({
        learnerId: body.learnerId,
        procedureName: body.procedureName,
        level: body.level || 'PERFORMED_WITH_SUPERVISION',
        evaluatedById: session.userId,
        isPassed: Boolean(body.isPassed),
        evaluatorRemarks: body.evaluatorRemarks || body.remarks,
      });
      return NextResponse.json({ success: true, data: assessment });
    }

    return NextResponse.json({ success: false, message: 'Unknown practicals action.' }, { status: 400 });
  } catch (error: any) {
    const status = error instanceof ClinicalPrivacyError ? 422 : 400;
    return NextResponse.json({ success: false, message: error.message }, { status });
  }
}
