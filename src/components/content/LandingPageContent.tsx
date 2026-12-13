'use client';

// src/components/content/LandingPageContent.tsx
// StratosCampus — Dynamic White-Label Institutional Public Portal

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Award,
  CheckCircle2,
  BookOpenCheck,
  Building2,
  MapPin,
  Phone,
  Mail,
  ArrowRight,
  Calendar,
  Users,
  Compass,
  Sparkles,
  LogIn,
  Layers,
  ShieldCheck,
  Palette,
  GraduationCap,
  Wrench,
  Briefcase,
} from 'lucide-react';
import { BrandLogo } from '@/components/branding/BrandLogo';
import { useBrand } from '@/components/branding/BrandProvider';
import { PLATFORM_BRAND } from '@/lib/branding';
import { SYSTEM_VERSION } from '@/config/version';
import { ContentCardItem } from '@/lib/contentCards';
import { EditorialBar } from './EditorialBar';
import { EditableCardWrapper } from './EditableCardWrapper';

interface LandingPageContentProps {
  initialCards: Record<string, ContentCardItem>;
  userCanEdit: boolean;
  user: {
    name: string;
    email: string;
    role: string;
    isSuperAdmin?: boolean;
  } | null;
}

export function LandingPageContent({
  initialCards,
  userCanEdit,
  user,
}: LandingPageContentProps) {
  const { brand, t } = useBrand();
  const [cards, setCards] = useState<Record<string, ContentCardItem>>(initialCards);
  const [isEditMode, setIsEditMode] = useState(userCanEdit);

  function handleCardUpdated(updated: ContentCardItem) {
    setCards((prev) => ({
      ...prev,
      [updated.cardKey]: updated,
    }));
  }

  const getCard = (key: string, fallback: Partial<ContentCardItem>): ContentCardItem => {
    return (
      cards[key] || {
        pageKey: 'landing',
        sectionKey: fallback.sectionKey || 'general',
        cardKey: key,
        title: fallback.title || '',
        subtitle: fallback.subtitle,
        badge: fallback.badge,
        body: fallback.body || '',
        ctaLabel: fallback.ctaLabel,
        ctaUrl: fallback.ctaUrl,
        metadata: fallback.metadata,
        displayOrder: 0,
        isPublished: true,
      }
    );
  };

  const heroMain = getCard('hero_main', {
    sectionKey: 'hero',
    title: 'Equipping Modern Workforce Talent with Industry-Ready Skills',
    subtitle: brand.tagline,
    badge: `${new Date().getFullYear()} Admissions Open`,
    body: `${brand.institutionName} delivers accredited, practice-driven ${t.programmePlural.toLowerCase()} combining hands-on workshops, verified assessments, and employer-aligned outcomes.`,
    ctaLabel: 'Start Online Application',
    ctaUrl: '/apply',
  });

  const heroIntake = getCard('hero_intake', {
    sectionKey: 'hero',
    title: `Active ${t.cohortSingular} & Enrolment Windows`,
    subtitle: `${new Date().getFullYear()} Training Calendar`,
    badge: 'Enrolling Now',
    body: `Applications are open for full-time diplomas, modular certifications, and employer-sponsored ${t.cohortPlural.toLowerCase()}.`,
    metadata: {
      items: [
        `Main ${t.cohortSingular}: Full-time Accredited Diplomas & Trade Certificates.`,
        `Modular & Short Courses: Evening, weekend, and block-release upskilling tracks.`,
        `Employer-Sponsored Training: Custom workforce cohorts with consolidated billing.`,
      ],
    },
  });

  const visionCard = getCard('vision', {
    sectionKey: 'vision_mission',
    title: 'Our Institutional Vision',
    body: 'To be a leading centre of excellence in practical, technology-enabled training that empowers graduates to thrive in modern industry.',
  });

  const missionCard = getCard('mission', {
    sectionKey: 'vision_mission',
    title: 'Our Mission',
    body: 'To deliver accessible, competency-based training and applied innovation aligned with employer demand and global quality standards.',
  });

  const valuesCard = getCard('values', {
    sectionKey: 'vision_mission',
    title: 'Core Institutional Values',
    body: 'Grounded in practical mastery, safety, ethical professionalism, and measurable graduate outcomes:',
    metadata: {
      items: ['Practical Mastery', 'Safety & Integrity', 'Industry Relevance', 'Lifelong Innovation'],
    },
  });

  const programmes = [
    getCard('prog_1', {
      sectionKey: 'programmes',
      title: 'Diploma in Electrical & Industrial Automation',
      subtitle: '2–3 Years • Full-Time / Block Release',
      badge: 'Accredited Trade',
      body: 'Hands-on training in industrial electrical installations, PLC automation, renewable solar micro-grids, and workplace safety compliance.',
      ctaLabel: 'Apply Now',
      ctaUrl: '/apply',
      metadata: {
        items: ['Industrial Wiring & Motor Control', 'PLC & Renewable Energy Labs', 'Supervised Industry Attachment'],
      },
    }),
    getCard('prog_2', {
      sectionKey: 'programmes',
      title: 'Diploma in Mechanical & Heavy Equipment Maintenance',
      subtitle: '2–3 Years • Workshop Intensive',
      badge: 'High Demand',
      body: 'Comprehensive competency training in diagnostics, hydraulics, fabrication, welding, and preventative plant maintenance.',
      ctaLabel: 'Apply Now',
      ctaUrl: '/apply',
      metadata: {
        items: ['Diagnostics & Hydraulics Workshop', 'Welding & Precision Fabrication', 'Competency Logbook Sign-off'],
      },
    }),
    getCard('prog_3', {
      sectionKey: 'programmes',
      title: 'Diploma in Information Technology & Digital Systems',
      subtitle: '2 Years • Hybrid / Campus',
      badge: 'Future Skills',
      body: 'Practical training in enterprise networking, cloud administration, software development, and data operations.',
      ctaLabel: 'Apply Now',
      ctaUrl: '/apply',
      metadata: {
        items: ['Networking & Cloud Labs', 'Web & Mobile Development', 'Capstone Industry Project'],
      },
    }),
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {userCanEdit && (
        <EditorialBar
          isEditMode={isEditMode}
          onToggleEditMode={() => setIsEditMode((v) => !v)}
          userCanEdit={userCanEdit}
          user={user}
        />
      )}

      {/* Top Public Navigation */}
      <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3.5 sm:px-6 lg:px-8">
          <Link href="/" className="min-w-0">
            <BrandLogo variant="horizontal" size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-xs font-bold text-slate-600">
            <a href="#programmes" className="hover:text-slate-900 transition">
              {t.programmePlural}
            </a>
            <a href="#pillars" className="hover:text-slate-900 transition">
              About Us
            </a>
            <a href="#platform" className="hover:text-slate-900 transition">
              Digital Campus
            </a>
            <a href="#contact" className="hover:text-slate-900 transition">
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
            {userCanEdit && (
              <Link
                href="/settings/branding"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
              >
                <Palette size={14} style={{ color: brand.primaryColor }} />
                Customize Brand
              </Link>
            )}
            <Link
              href={user ? '/portal/executive' : '/login'}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800 hover:bg-slate-50 transition"
            >
              <LogIn size={14} />
              {user ? 'Command Centre' : 'Staff & Portal Sign In'}
            </Link>
            {brand.customSettings.enableOnlineApplications && (
              <Link
                href="/apply"
                style={{ backgroundColor: brand.primaryColor }}
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold text-white shadow-sm hover:opacity-95 transition"
              >
                Apply Now
                <ArrowRight size={14} />
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section
        className="relative overflow-hidden text-white"
        style={{
          background: `linear-gradient(135deg, ${brand.headerBgColor} 0%, ${brand.primaryColor} 100%)`,
        }}
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-22">
          <div className="grid gap-10 lg:grid-cols-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <EditableCardWrapper
                card={heroMain}
                isEditMode={isEditMode}
                onCardUpdated={handleCardUpdated}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-bold text-white backdrop-blur-sm border border-white/20">
                  <Sparkles size={13} style={{ color: brand.accentColor }} />
                  <span>{heroMain.badge || 'Admissions Open'}</span>
                </div>
                <h1 className="mt-4 text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                  {heroMain.title}
                </h1>
                <p className="mt-4 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                  {heroMain.body}
                </p>
              </EditableCardWrapper>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {brand.customSettings.enableOnlineApplications && (
                  <Link
                    href={heroMain.ctaUrl || '/apply'}
                    style={{ backgroundColor: brand.accentColor }}
                    className="inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-black text-white shadow-lg hover:opacity-95 transition"
                  >
                    {heroMain.ctaLabel || 'Start Online Application'}
                    <ArrowRight size={16} />
                  </Link>
                )}
                <Link
                  href={user ? '/portal/executive' : '/login'}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm hover:bg-white/20 transition"
                >
                  <GraduationCap size={16} />
                  {t.sponsorPortalLabel}
                </Link>
                <Link
                  href="/settings/branding"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-black/20 px-4 py-3 text-xs font-bold text-slate-100 hover:bg-black/35 transition"
                >
                  <Palette size={15} />
                  White-Label Studio
                </Link>
              </div>

              {/* Dynamic Accreditation Pills */}
              {brand.accreditations.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-3">
                  {brand.accreditations.map((acc, idx) => (
                    <span
                      key={`${acc.code}-${idx}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-semibold text-slate-100"
                    >
                      <ShieldCheck size={13} style={{ color: brand.secondaryColor }} />
                      {acc.name}
                    </span>
                  ))}
                </div>
              )}
            </div>

            {/* Right Intake Card */}
            <div className="lg:col-span-5">
              <EditableCardWrapper
                card={heroIntake}
                isEditMode={isEditMode}
                onCardUpdated={handleCardUpdated}
              >
                <div className="rounded-2xl border border-white/20 bg-white/10 p-6 backdrop-blur-md shadow-2xl">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-200">
                      <Calendar size={14} />
                      {heroIntake.subtitle || `${t.cohortSingular} Schedule`}
                    </span>
                    <span
                      className="rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase text-white"
                      style={{ backgroundColor: brand.secondaryColor }}
                    >
                      {heroIntake.badge || 'Active'}
                    </span>
                  </div>
                  <h2 className="mt-3 text-xl font-black text-white">{heroIntake.title}</h2>
                  <p className="mt-2 text-xs text-slate-200 leading-relaxed">{heroIntake.body}</p>
                  <ul className="mt-4 space-y-2.5">
                    {(heroIntake.metadata?.items || []).map((item, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-100">
                        <CheckCircle2 size={15} className="mt-0.5 shrink-0" style={{ color: brand.secondaryColor }} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </EditableCardWrapper>
            </div>
          </div>
        </div>
      </section>

      {/* Flagship Programmes Section */}
      <section id="programmes" className="mx-auto max-w-7xl w-full px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span
              className="text-xs font-black uppercase tracking-widest"
              style={{ color: brand.primaryColor }}
            >
              Accredited Curricula
            </span>
            <h2 className="mt-1 text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
              Featured {t.programmePlural}
            </h2>
          </div>
          <p className="text-xs text-slate-600 max-w-md">
            Every programme card below is editable inline by authorised administrators to reflect your exact catalogue, entry requirements, and intake schedule.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {programmes.map((prog) => (
            <EditableCardWrapper
              key={prog.cardKey}
              card={prog}
              isEditMode={isEditMode}
              onCardUpdated={handleCardUpdated}
            >
              <div className="flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:shadow-md transition">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="rounded-full px-2.5 py-1 text-[10px] font-black uppercase tracking-wider"
                      style={{
                        backgroundColor: `${brand.primaryColor}15`,
                        color: brand.primaryColor,
                      }}
                    >
                      {prog.badge || t.programmeSingular}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-500">{prog.subtitle}</span>
                  </div>
                  <h3 className="mt-4 text-lg font-black text-slate-900">{prog.title}</h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{prog.body}</p>
                  {prog.metadata?.items && (
                    <ul className="mt-4 space-y-1.5">
                      {prog.metadata.items.map((pt, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs text-slate-700">
                          <CheckCircle2 size={14} style={{ color: brand.secondaryColor }} className="shrink-0" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                {brand.customSettings.enableOnlineApplications && (
                  <Link
                    href={prog.ctaUrl || '/apply'}
                    style={{ color: brand.primaryColor }}
                    className="mt-6 inline-flex items-center gap-1.5 text-xs font-black hover:underline"
                  >
                    {prog.ctaLabel || `Apply for ${t.programmeSingular}`}
                    <ArrowRight size={14} />
                  </Link>
                )}
              </div>
            </EditableCardWrapper>
          ))}
        </div>
      </section>

      {/* Vision, Mission & Values */}
      <section id="pillars" className="bg-white border-y border-slate-200">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            {[
              { card: visionCard, icon: Compass },
              { card: missionCard, icon: Award },
              { card: valuesCard, icon: ShieldCheck },
            ].map(({ card, icon: Icon }) => (
              <EditableCardWrapper
                key={card.cardKey}
                card={card}
                isEditMode={isEditMode}
                onCardUpdated={handleCardUpdated}
              >
                <div className="h-full rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                  <div
                    className="grid h-11 w-11 place-items-center rounded-xl text-white shadow-sm"
                    style={{ backgroundColor: brand.primaryColor }}
                  >
                    <Icon size={20} />
                  </div>
                  <h3 className="mt-4 text-base font-black text-slate-900">{card.title}</h3>
                  <p className="mt-2 text-xs text-slate-600 leading-relaxed">{card.body}</p>
                  {card.metadata?.items && (
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {card.metadata.items.map((v, i) => (
                        <span
                          key={i}
                          className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700"
                        >
                          {v}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </EditableCardWrapper>
            ))}
          </div>
        </div>
      </section>

      {/* Modern Training OS Capabilities Showcase */}
      <section id="platform" className="mx-auto max-w-7xl w-full px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span
            className="text-xs font-black uppercase tracking-widest"
            style={{ color: brand.primaryColor }}
          >
            Integrated Digital Infrastructure
          </span>
          <h2 className="mt-2 text-2xl sm:text-3xl font-black text-slate-900">
            Unified Operations Across Every {t.campusSingular}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            Designed for offline-capable field and campus operations, double-entry finance, competency logbooks, and verifiable digital credentials.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Users,
              title: t.admissionsLabel,
              desc: `Digital intake screening, automated offer letters, and ${t.learnerSingular.toLowerCase()} registration.`,
            },
            {
              icon: Wrench,
              title: t.practicalModuleLabel,
              desc: t.practicalModuleDesc,
            },
            {
              icon: BookOpenCheck,
              title: `${t.programmePlural} & Grading`,
              desc: 'Competency-based rubrics, moderation workflows, and QR-verifiable academic transcripts.',
            },
            {
              icon: Briefcase,
              title: 'Finance & Sponsor Billing',
              desc: `Double-entry fee ledgers in ${brand.currency}, mobile money reconciliation, and employer invoicing.`,
            },
          ].map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div
                  className="grid h-10 w-10 place-items-center rounded-xl"
                  style={{
                    backgroundColor: `${brand.primaryColor}14`,
                    color: brand.primaryColor,
                  }}
                >
                  <Icon size={19} />
                </div>
                <h3 className="mt-3.5 text-sm font-black text-slate-900">{cap.title}</h3>
                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">{cap.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact & Footer */}
      <footer
        id="contact"
        className="mt-auto text-slate-200 border-t border-white/10"
        style={{ backgroundColor: brand.headerBgColor }}
      >
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 md:grid-cols-3">
            <div>
              <BrandLogo variant="horizontal" size="sm" inverted />
              <p className="mt-3 text-xs text-slate-300 leading-relaxed max-w-sm">
                {brand.tagline}
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-black uppercase tracking-wider text-white">Contact & Location</p>
              <p className="flex items-start gap-2 text-slate-300">
                <MapPin size={14} className="mt-0.5 shrink-0" style={{ color: brand.accentColor }} />
                <span>
                  {brand.address}, {brand.city}, {brand.country}
                </span>
              </p>
              <p className="flex items-center gap-2 text-slate-300">
                <Phone size={14} style={{ color: brand.accentColor }} />
                <span>{brand.supportPhone}</span>
              </p>
              <p className="flex items-center gap-2 text-slate-300">
                <Mail size={14} style={{ color: brand.accentColor }} />
                <a href={`mailto:${brand.email}`} className="hover:text-white underline">
                  {brand.email}
                </a>
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-black uppercase tracking-wider text-white">Quick Access</p>
              <div className="flex flex-col gap-1.5 text-slate-300">
                <Link href="/login" className="hover:text-white transition">
                  Staff & Faculty Sign In
                </Link>
                <Link href="/apply" className="hover:text-white transition">
                  Online Application Portal
                </Link>
                <Link href="/settings/branding" className="hover:text-white transition">
                  Brand & Customization Studio
                </Link>
                <Link href="/portal/executive" className="hover:text-white transition">
                  Executive Dashboard
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-10 border-t border-white/10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-slate-400">
            <p>
              © {new Date().getFullYear()} {brand.institutionName}. {brand.customSettings.footerText}
            </p>
            <div className="flex items-center gap-3">
              <span className="rounded-full bg-white/10 px-2.5 py-0.5 font-mono text-[10px] text-white">
                {SYSTEM_VERSION.version}
              </span>
              {brand.customSettings.poweredByVisible && (
                <span>
                  Powered by <strong className="text-white">{PLATFORM_BRAND.productName}</strong>
                </span>
              )}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
