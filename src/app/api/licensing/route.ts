// src/app/api/licensing/route.ts
// StratosCampus Commercial Licensing API: status, key activation, plan switching & vendor key issuance

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { AuthSession, extractAuthHeader, verifyToken } from '@/server/auth';
import {
  LicensingService,
  canIssueVendorLicenseKeys,
  canManageLicensing,
} from '@/server/services/licensing.service';
import {
  BillingCycleKey,
  CommercialTierKey,
  PUBLIC_COMMERCIAL_TIERS,
  buildDefaultTrialLicense,
  issueLicenseSchema,
} from '@/lib/licensing';

function resolveSession(request: Request): AuthSession | null {
  const headerToken = extractAuthHeader(request.headers.get('authorization'));
  if (headerToken) {
    const parsed = verifyToken(headerToken);
    if (parsed) return parsed;
  }

  try {
    const cookieStore = cookies();
    const cookieToken =
      cookieStore.get('stratos_session')?.value ||
      cookieStore.get('nwuchas_cmis_session')?.value ||
      cookieStore.get('edusphere_session')?.value ||
      cookieStore.get('token')?.value;
    if (cookieToken) {
      return verifyToken(cookieToken);
    }
  } catch {}

  return null;
}

export async function GET(request: Request) {
  try {
    const session = resolveSession(request);
    const license = await LicensingService.getLicenseState(session?.organisationId);
    return NextResponse.json({
      success: true,
      data: license,
      plans: PUBLIC_COMMERCIAL_TIERS,
      canManage: canManageLicensing(session),
      canIssueKeys: canIssueVendorLicenseKeys(session),
    });
  } catch {
    return NextResponse.json({
      success: true,
      data: buildDefaultTrialLicense(),
      plans: PUBLIC_COMMERCIAL_TIERS,
      canManage: false,
      canIssueKeys: false,
    });
  }
}

export async function POST(request: Request) {
  const session = resolveSession(request);
  if (!session?.organisationId) {
    return NextResponse.json(
      { success: false, message: 'Authentication required to manage commercial licenses.', code: 'UNAUTHORIZED' },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const action = String(body?.action || '');

    if (action === 'activate') {
      const licenseKey = String(body?.licenseKey || '').trim();
      if (!licenseKey) {
        return NextResponse.json(
          { success: false, message: 'Please paste a valid STRATOS-* license key.', code: 'VALIDATION_ERROR' },
          { status: 400 }
        );
      }
      const updated = await LicensingService.activateLicenseKey(
        session.organisationId,
        licenseKey,
        session
      );
      return NextResponse.json({
        success: true,
        message: `License ${updated.licenseId} activated (${updated.planName}).`,
        data: updated,
      });
    }

    if (action === 'issue') {
      if (!canIssueVendorLicenseKeys(session)) {
        return NextResponse.json(
          { success: false, message: 'Only Platform Super Administrators may issue license keys.', code: 'FORBIDDEN' },
          { status: 403 }
        );
      }
      const parsed = issueLicenseSchema.safeParse(body);
      if (!parsed.success) {
        return NextResponse.json(
          { success: false, message: 'Invalid license issuance parameters.', issues: parsed.error.flatten() },
          { status: 400 }
        );
      }
      const issued = LicensingService.issueLicenseKey(parsed.data, session);
      return NextResponse.json({
        success: true,
        message: 'Signed StratosCampus commercial license key generated.',
        data: issued,
      });
    }

    if (action === 'switch_plan') {
      const tier = body?.tier as CommercialTierKey;
      const billingCycle = (body?.billingCycle as BillingCycleKey) || 'ANNUAL';
      const updated = await LicensingService.switchPlan(
        session.organisationId,
        tier,
        billingCycle,
        session
      );
      return NextResponse.json({
        success: true,
        message: `Subscription updated to ${updated.planName} (${billingCycle}).`,
        data: updated,
      });
    }

    return NextResponse.json(
      { success: false, message: 'Unsupported licensing action.', code: 'INVALID_ACTION' },
      { status: 400 }
    );
  } catch (error: any) {
    const msg = error?.message || 'Licensing operation failed.';
    const status = msg.startsWith('Forbidden') ? 403 : 400;
    return NextResponse.json({ success: false, message: msg, code: 'LICENSING_ERROR' }, { status });
  }
}
