'use client';

import React from 'react';
import { X, Printer, Award, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { Application } from '../modules/AdmissionsConsole';
import { BrandEmblemSvg } from '@/components/branding/BrandLogo';
import { useBrand } from '@/components/branding/BrandProvider';

interface ProvisionalOfferLetterModalProps {
  application: Application;
  onClose: () => void;
  onAccept?: () => void;
}

export function ProvisionalOfferLetterModal({
  application,
  onClose,
  onAccept,
}: ProvisionalOfferLetterModalProps) {
  const { brand, t } = useBrand();

  const meta = application.statusHistory?.find((h) => h.metadataJson)?.metadataJson
    ? JSON.parse(application.statusHistory.find((h) => h.metadataJson)!.metadataJson!)
    : {};

  const year = new Date().getFullYear();
  const refNumber = `${brand.institutionCode}/ADM/OFFER/${year}/${application.applicationNumber}`;
  const issueDate = application.decisionAt
    ? new Date(application.decisionAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const accreditationLine =
    brand.accreditations.length > 0
      ? brand.accreditations.map((a) => a.name).join(' and ')
      : 'applicable national training and quality assurance standards';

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
            <Award className="h-4 w-4 text-emerald-700" /> Official Provisional Admission Offer
          </span>
          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition shadow-sm"
            >
              <Printer className="h-3.5 w-3.5" /> Print Offer Letter
            </button>
            {onAccept && application.status === 'OFFERED' && (
              <button
                onClick={onAccept}
                style={{ backgroundColor: brand.primaryColor }}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-xs font-bold text-white hover:opacity-95 transition shadow-sm"
              >
                <CheckCircle2 className="h-3.5 w-3.5" /> Accept Offer &amp; Pay Deposit →
              </button>
            )}
          </div>
        </div>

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
              {brand.address}, {brand.city}, {brand.country}
            </p>
            <p className="text-[10px] text-slate-500 font-sans">
              Tel: {brand.supportPhone} • Email: {brand.email} • Web: {brand.websiteUrl}
            </p>
          </div>

          {/* Letter Meta */}
          <div className="mt-5 flex justify-between text-xs font-sans text-slate-500 border-b border-slate-200 pb-3">
            <div>
              <span>Our Ref: </span>
              <strong className="text-slate-900 font-mono">{refNumber}</strong>
            </div>
            <div>
              <span>Date of Issue: </span>
              <strong className="text-slate-900">{issueDate}</strong>
            </div>
          </div>

          {/* Recipient Box */}
          <div className="mt-4 text-xs font-sans">
            <p className="font-bold text-sm text-slate-900">
              {application.firstName} {application.middleName || ''} {application.lastName}
            </p>
            <p className="text-slate-700">National ID / Ref: {meta.nrc || 'On file'}</p>
            {meta.residentialAddress && <p className="text-slate-700">{meta.residentialAddress}</p>}
            <p className="text-slate-500">
              {application.phone} • {application.email}
            </p>
          </div>

          {/* Salutation & Subject */}
          <div className="mt-5">
            <p className="text-xs text-slate-800">Dear {application.firstName},</p>
            <h3
              className="mt-2 text-sm font-bold uppercase tracking-wide underline underline-offset-4"
              style={{ color: brand.primaryColor }}
            >
              RE: PROVISIONAL OFFER OF ADMISSION FOR {year} — {application.programmeChoice?.toUpperCase()}
            </h3>
          </div>

          {/* Letter Body */}
          <div className="mt-4 space-y-3 text-xs leading-relaxed font-sans text-slate-700">
            <p>
              The Admissions Committee of <strong>{brand.institutionName}</strong> is pleased to inform you that you have been offered{' '}
              <strong>Provisional Admission</strong> into the <strong>{application.programmeChoice}</strong> for the{' '}
              <strong>{application.intakeLabel}</strong>.
            </p>

            <p>
              This offer is issued in accordance with the quality and accreditation standards of{' '}
              <strong>{accreditationLine}</strong>.
            </p>

            {/* Fees & Payment Guidance */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 font-sans text-xs">
              <span className="font-bold text-slate-900 block mb-1.5 uppercase tracking-wider text-[11px]">
                Approved Institutional Payment Channels ({brand.currency}):
              </span>
              <p className="text-[11px] text-slate-600 leading-5">
                1. <strong>Mobile Money &amp; Digital Payments:</strong> Use your Application Number{' '}
                <span className="font-mono font-bold text-emerald-800">{application.applicationNumber}</span> as the payment reference.<br />
                2. <strong>Institutional Bank Transfer:</strong> Refer to the official fee schedule issued by the{' '}
                <strong>{brand.shortName}</strong> Finance Office ({brand.email}).
              </p>
            </div>

            <p>
              Please confirm your acceptance of this offer by submitting your payment confirmation through the online candidate portal or at the Finance Office. Upon verification, your official{' '}
              <strong>Final Acceptance &amp; Enrolment Letter</strong> signed by {t.officialSignatoryName} will be issued.
            </p>
          </div>

          {/* Signatures */}
          <div className="mt-8 flex justify-between items-end border-t border-slate-200 pt-6 font-sans text-xs">
            <div>
              <div className="h-10 border-b border-dashed border-slate-300 w-44 flex items-center justify-center font-serif italic font-bold text-slate-700">
                {t.officialSignatoryName}
              </div>
              <p className="font-bold text-slate-900 mt-1">{t.officialSignatoryName}</p>
              <p className="text-[11px] text-slate-500">{t.officialSignatoryTitle}</p>
            </div>

            <div className="text-right">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[10px] font-bold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" /> Digitally Certified by Admissions Board
              </div>
              <p className="text-[10px] text-slate-500 mt-1">{brand.shortName} Official Document</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
