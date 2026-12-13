import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { verifyToken } from '@/server/auth';
import { hasPermission } from '@/server/authorization';
import { ContentCardService } from '@/server/services/content.service';
import { BrandingService } from '@/server/services/branding.service';
import { LandingPageContent } from '@/components/content/LandingPageContent';
import { PLATFORM_BRAND } from '@/lib/branding';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const brand = await BrandingService.getBrandConfig();
  return {
    title: `${brand.institutionName} (${brand.shortName}) — ${brand.terminology.commandCenterLabel}`,
    description: `${brand.tagline} Powered by ${PLATFORM_BRAND.productName}.`,
  };
}

function checkUserCanEdit(session: any): boolean {
  if (!session) return false;
  if (session.isSuperAdmin) return true;
  const role = session.role;
  if (
    role === 'PLATFORM_SUPER_ADMIN' ||
    role === 'SCHOOL_PROPRIETOR' ||
    role === 'INSTITUTION_ADMIN' ||
    role === 'IT_ADMIN' ||
    role === 'REGISTRAR'
  ) {
    return true;
  }
  return hasPermission(session, 'content:manage');
}

export default async function PublicInstitutionLandingPage() {
  const cookieStore = cookies();
  const token =
    cookieStore.get('stratos_session')?.value ||
    cookieStore.get('nwuchas_cmis_session')?.value ||
    cookieStore.get('edusphere_session')?.value ||
    cookieStore.get('token')?.value;

  const session = token ? verifyToken(token) : null;
  const userCanEdit = checkUserCanEdit(session);

  const { cardDict } = await ContentCardService.getCardsForPage(
    session?.organisationId || undefined,
    'landing'
  );

  const userSummary = session
    ? {
        name: `${session.firstName} ${session.lastName}`,
        email: session.email,
        role: session.role,
        isSuperAdmin: !!session.isSuperAdmin,
      }
    : null;

  return (
    <LandingPageContent
      initialCards={cardDict}
      userCanEdit={userCanEdit}
      user={userSummary}
    />
  );
}
