// src/app/api/branding/route.ts
// GET (public/authenticated tenant brand config) & PUT/PATCH (admin save)

import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { extractAuthHeader, verifyToken, AuthSession } from '@/server/auth';
import { BrandingService, canManageBranding } from '@/server/services/branding.service';
import {
  DEFAULT_BRAND_CONFIG,
  INSTITUTION_PRESETS,
  tenantBrandConfigSchema,
} from '@/lib/branding';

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
  } catch {
    // cookies() unavailable in some test harnesses
  }

  return null;
}

export async function GET(request: Request) {
  try {
    const session = resolveSession(request);
    const config = await BrandingService.getBrandConfig(session?.organisationId);
    return NextResponse.json({
      success: true,
      data: config,
      presets: Object.values(INSTITUTION_PRESETS),
      canEdit: canManageBranding(session),
    });
  } catch {
    return NextResponse.json({
      success: true,
      data: DEFAULT_BRAND_CONFIG,
      presets: Object.values(INSTITUTION_PRESETS),
      canEdit: false,
    });
  }
}

async function handleUpsert(request: Request) {
  const session = resolveSession(request);
  if (!session?.organisationId) {
    return NextResponse.json(
      { success: false, message: 'Authentication required to update institutional branding.', code: 'UNAUTHORIZED' },
      { status: 401 }
    );
  }

  if (!canManageBranding(session)) {
    return NextResponse.json(
      { success: false, message: 'Only authorised institution administrators may customize branding and settings.', code: 'FORBIDDEN' },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const parsed = tenantBrandConfigSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid branding configuration. Please check highlighted fields.',
          code: 'VALIDATION_ERROR',
          issues: parsed.error.flatten(),
        },
        { status: 400 }
      );
    }

    const updated = await BrandingService.saveBrandConfig(
      session.organisationId,
      parsed.data as any,
      session
    );

    return NextResponse.json({
      success: true,
      message: 'Institutional branding and customization settings saved.',
      data: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        message: error?.message || 'Unable to save branding configuration.',
        code: 'BRANDING_SAVE_ERROR',
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  return handleUpsert(request);
}

export async function PATCH(request: Request) {
  return handleUpsert(request);
}
