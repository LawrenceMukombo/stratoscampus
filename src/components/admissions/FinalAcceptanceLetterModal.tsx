'use client';

import React from 'react';
import { X, Printer, CheckCircle2 } from 'lucide-react';
import { Application } from '../modules/AdmissionsConsole';
import { BrandEmblemSvg } from '@/components/branding/BrandLogo';
import { useBrand } from '@/components/branding/BrandProvider';

interface FinalAcceptanceLetterModalProps {
  application: Application;
  onClose: () => void;
}

export function FinalAcceptanceLetterModal({
  application,
  onClose,
}: FinalAcceptanceLetterModalProps) {
  const { brand, t } = useBrand();

  const meta = application.statusHistory?.find((h) => h.metadataJson)?.metadataJson
    ? JSON.parse(application.statusHistory.find((h) => h.metadataJson)!.metadataJson!)
    : {};

  // Only a real, server-issued learner/student number may appear on an official letter.
  const studentNumber = application.enrolledLearner?.studentNumber || null;
  const isEnrolled = Boolean(studentNumber);
  const paymentReference: string | null = meta.paymentConfirmation?.reference || null;
  const year = new Date().getFullYear();
  const refNumber = `${brand.institutionCode}/REG/ACCEPT/${year}/${application.applicationNumber}`;
  const accreditationsText =
    brand.accreditations.length > 0
      ? brand.accreditations.map((a) => a.code).join(' / ')
      : 'Institutional Quality Standards';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 print:p-0 print:bg-white">
      <div className="relative max-h-[94vh] w-full max-w-3xl overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl sm:p-10 text-slate-900 print:max-h-none print:w-full print:border-none print:p-8">
        <button
          onClick={onClose}
          className="absolute right-6 top-6 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition print:hidden"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Action Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4 print:hidden">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
            <CheckCircle2 className="h-4 w-4 text-emerald-700" /> Official Final Acceptance &amp; Enrolment Letter
          </span>
          <div className="flex items-center gap-2">
            <button
              id="print-acceptance-letter"
              onClick={() => window.print()}
              disabled={!isEnrolled}
              title={
                isEnrolled
                  ? 'Print the official letter'
                  : `Available once the ${t.learnerSingular.toLowerCase()} has been enrolled and issued an ID number`
              }
              style={{ backgroundColor: brand.primaryColor }}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold text-white hover:opacity-95 transition shadow-sm disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Printer className="h-3.5 w-3.5" /> Print Acceptance Letter
            </button>
          </div>
        </div>

        {!isEnrolled && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 print:hidden"
          >
            <strong>Draft preview — not yet valid.</strong> This applicant has not been enrolled, so no{' '}
            {t.learnerSingular.toLowerCase()} number has been issued. Complete enrolment in the Admissions workflow before printing this letter.
          </div>
        )}

        {/* Printable Official Letterhead */}
        <div className="mt-6 text-slate-800 print:mt-0 font-serif leading-relaxed">
          {/* Institutional Crest & Header */}
          <div className="text-center border-b-2 pb-5" style={{ borderColor: brand.primaryColor }}>
            <div className="mx-auto flex justify-center mb-2">
              <BrandEmblemSvg size={60} />
            </div>
            <h1
              className="text-xl sm:text-2xl font-black uppercase tracking-wider font-sans"
              style={{ color: brand.headerBgColor }}
            >
              {brand.institutionName}
            </h1>
            <h2
              className="text-xs sm:text-sm font-bold tracking-wider font-sans mt-0.5"
              style={{ color: brand.primaryColor }}
            >
              {brand.tagline}
            </h2>
            <p className="text-[11px] text-slate-600 font-sans mt-1">
              {t.officialSignatoryTitle} • {brand.address}, {brand.city}, {brand.country}
            </p>
            <p className="text-[10px] text-slate-500 font-sans">
              Tel: {brand.supportPhone} • Email: {brand.email} • Web: {brand.websiteUrl}
            </p>
          </div>

          {/* Letter Meta with Registration Number */}
          <div className="mt-5 flex flex-wrap justify-between items-center text-xs font-sans text-slate-500 border-b border-slate-200 pb-3 gap-2">
            <div>
              <span>Official Reference: </span>
              <strong className="text-slate-900 font-mono">{refNumber}</strong>
            </div>
            <div className="flex items-center gap-3">
              <span>{t.learnerSingular} Registration Number: </span>
              <span className="font-mono text-sm font-extrabold text-emerald-800 border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 rounded-md">
                {studentNumber || 'Pending enrolment'}
              </span>
            </div>
          </div>

          {/* Recipient Box */}
          <div className="mt-4 text-xs font-sans">
            <p className="font-bold text-sm text-slate-900">
              {application.firstName} {application.middleName || ''} {application.lastName}
            </p>
            <p className="text-slate-700">National ID / Ref: {meta.nrc || 'Not recorded'}</p>
            {meta.residentialAddress && <p className="text-slate-700">{meta.residentialAddress}</p>}
          </div>

          {/* Subject */}
          <div className="mt-5">
            <p className="text-xs text-slate-800">Dear {application.firstName},</p>
            <h3
              className="mt-2 text-sm font-bold uppercase tracking-wide underline underline-offset-4"
              style={{ color: brand.primaryColor }}
            >
              RE: FINAL CONFIRMATION OF ADMISSION &amp; ENROLMENT — {application.programmeChoice?.toUpperCase()}
            </h3>
          </div>

          {/* Letter Content */}
          <div className="mt-4 space-y-3 text-xs leading-relaxed font-sans text-slate-700">
            <p>
              Following your acceptance of our Provisional Offer and the verification of your commitment deposit through our Finance Office (Ref:{' '}
              <span className="font-mono font-bold text-emerald-800">
                {paymentReference || 'Pending verification'}
              </span>
              ), the Academic Board and Management of <strong>{brand.institutionName}</strong> are pleased to confer upon you{' '}
              <strong>Full Formal Admission</strong> as an enrolled {t.learnerSingular.toLowerCase()}.
            </p>

            <p>
              You have been formally registered and assigned {t.learnerSingular} Identification Number:{' '}
              <strong className="font-mono text-emerald-800">{studentNumber || 'Pending enrolment'}</strong>.
            </p>

            {/* Reporting and Induction Grid */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 font-sans text-xs">
              <span className="font-bold text-slate-900 block mb-2 uppercase tracking-wider text-[11px]">
                Orientation &amp; Reporting Details:
              </span>
              <div className="grid gap-2 sm:grid-cols-2 text-[11px]">
                <div>
                  <span className="text-slate-500 block">{t.cohortSingular}:</span>
                  <strong className="text-slate-900">{application.intakeLabel}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{t.campusSingular} Venue:</span>
                  <strong className="text-slate-900">
                    {brand.address}, {brand.city}, {brand.country}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-500 block">{t.programmeSingular}:</span>
                  <strong className="text-slate-900">{application.programmeChoice}</strong>
                </div>
                <div>
                  <span className="text-slate-500 block">Accreditation Alignment:</span>
                  <strong className="text-emerald-800">Confirmed Eligible ({accreditationsText})</strong>
                </div>
              </div>
            </div>

            <p>
              Please present this original Final Acceptance Letter along with your official identity document and certified prior academic certificates upon arrival for orientation and your {t.learnerSingular.toLowerCase()} ID card.
            </p>

            <p>
              On behalf of the Governing Board, Faculty, and {t.instructorPlural}, we congratulate you on your admission and welcome you to the{' '}
              <strong>{brand.institutionName}</strong> community.
            </p>
          </div>

          {/* Official Signatories */}
          <div className="mt-8 grid grid-cols-2 gap-6 border-t border-slate-200 pt-6 font-sans text-xs">
            <div>
              <div className="h-12 border-b border-dashed border-slate-300 w-44 flex items-center justify-center font-serif italic text-sm font-bold text-slate-700">
                {t.officialSignatoryName}
              </div>
              <p className="font-bold text-slate-900 mt-1">{t.officialSignatoryName}</p>
              <p className="text-[10px] text-slate-600 font-semibold">{t.officialSignatoryTitle}</p>
              <span className="inline-block mt-1 rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[9px] font-mono text-slate-700">
                Seal ID: REG-{brand.institutionCode}-{year}
              </span>
            </div>

            <div className="text-right">
              <div className="h-12 border-b border-dashed border-slate-300 w-44 ml-auto flex items-center justify-center font-serif italic text-sm font-bold text-slate-700">
                Office of Admissions
              </div>
              <p className="font-bold text-slate-900 mt-1">{brand.shortName} Admissions Board</p>
              <p className="text-[10px] text-slate-600 font-semibold">{brand.institutionName}</p>
              <span className="inline-block mt-1 rounded bg-slate-100 border border-slate-200 px-1.5 py-0.5 text-[9px] font-mono text-slate-700">
                Verified Seal: {brand.institutionCode}-{year}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
