// src/app/layout.tsx
import './globals.css';
import type { Metadata, Viewport } from 'next';
import { cookies } from 'next/headers';
import { Inter } from 'next/font/google';
import { StratosShell } from '@/components/NwuchasShell';
import { ServiceWorkerRegistration } from '@/components/ServiceWorkerRegistration';
import { InactivityTimeoutProvider } from '@/components/security/InactivityTimeoutProvider';
import { BrandProvider } from '@/components/branding/BrandProvider';
import { BrandingService } from '@/server/services/branding.service';
import { verifyToken } from '@/server/auth';
import { PLATFORM_BRAND } from '@/lib/branding';

const inter = Inter({ subsets: ['latin'] });

async function resolveInitialBrand() {
  try {
    const cookieStore = cookies();
    const token =
      cookieStore.get('stratos_session')?.value ||
      cookieStore.get('nwuchas_cmis_session')?.value ||
      cookieStore.get('edusphere_session')?.value ||
      cookieStore.get('token')?.value;
    const session = token ? verifyToken(token) : null;
    return await BrandingService.getBrandConfig(session?.organisationId);
  } catch {
    return await BrandingService.getBrandConfig();
  }
}

export async function generateViewport(): Promise<Viewport> {
  const brand = await resolveInitialBrand();
  return {
    themeColor: brand.primaryColor || '#0F4C81',
    width: 'device-width',
    initialScale: 1,
    maximumScale: 5,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const brand = await resolveInitialBrand();
  return {
    title: `${brand.shortName} — ${brand.institutionName}`,
    description: `${brand.tagline} Powered by ${PLATFORM_BRAND.productName}.`,
    manifest: '/manifest.webmanifest',
    icons: {
      icon: [{ url: '/icons/icon-192.svg', sizes: '192x192', type: 'image/svg+xml' }],
      apple: '/icons/icon-192.svg',
    },
  };
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const initialBrand = await resolveInitialBrand();

  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} bg-slate-50 text-slate-900 antialiased`} suppressHydrationWarning>
        <BrandProvider initialBrand={initialBrand}>
          <ServiceWorkerRegistration />
          <InactivityTimeoutProvider>
            <StratosShell>{children}</StratosShell>
          </InactivityTimeoutProvider>
        </BrandProvider>
      </body>
    </html>
  );
}
