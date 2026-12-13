'use client';

// src/components/admin/BrandCustomizationStudio.tsx
// StratosCampus — Commercial White-Label Branding, Terminology & Institution Preset Studio

import React, { useEffect, useState } from 'react';
import {
  Palette,
  Building2,
  BookOpen,
  Layers,
  Globe,
  Save,
  RotateCcw,
  Upload,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Plus,
  Trash2,
  Eye,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import {
  CURATED_COLOR_PALETTES,
  DEFAULT_BRAND_CONFIG,
  INSTITUTION_PRESETS,
  InstitutionPresetId,
  PLATFORM_BRAND,
  TenantBrandConfig,
  buildDefaultBrandConfig,
} from '@/lib/branding';
import { useBrand } from '@/components/branding/BrandProvider';
import { BrandLogo } from '@/components/branding/BrandLogo';

type StudioTab = 'preset' | 'visual' | 'terminology' | 'modules' | 'regional';

const MODULE_META: {
  key: keyof TenantBrandConfig['enabledModules'];
  label: string;
  description: string;
}[] = [
  { key: 'admissions', label: 'Admissions & Intake', description: 'Online applications, candidate screening, offers, and enrolment.' },
  { key: 'academics', label: 'Academics & Assessments', description: 'Programmes, cohorts, timetables, grading, and moderation.' },
  { key: 'attendance', label: 'Attendance & Engagement', description: 'Session registers, participation metrics, and early alerts.' },
  { key: 'practicalLearning', label: 'Workshops / Practicals / Clinical', description: 'Logbooks, industrial attachments, labs, or ward rotations.' },
  { key: 'finance', label: 'Finance & Fee Ledger', description: 'Double-entry invoicing, receipts, mobile money, and reconciliation.' },
  { key: 'hr', label: 'Staff, Trainers & Payroll', description: 'Staff directory, contracts, leave, and statutory payroll runs.' },
  { key: 'operations', label: 'Campus & Facility Operations', description: 'Workshops, accommodation, transport, and facility tickets.' },
  { key: 'assets', label: 'Equipment & Asset Register', description: 'Machinery, lab tools, depreciation, and maintenance logs.' },
  { key: 'communications', label: 'Communications & Notices', description: 'Targeted announcements, SMS/email alerts, and campus chat.' },
  { key: 'documents', label: 'Official Letters & Certificates', description: 'Branded letters, transcripts, and QR-verifiable certificates.' },
  { key: 'calendar', label: 'Academic & Training Calendar', description: 'Terms, intake windows, exam dates, and institutional events.' },
  { key: 'portal', label: 'Learner & Sponsor Portal', description: 'Self-service portal for learners, employers, and guardians.' },
  { key: 'integrations', label: 'Integrations & Compliance', description: 'Payment gateways, regulatory indexing, and API health.' },
];

export function BrandCustomizationStudio() {
  const { brand, setBrand, saveBrand, canEdit } = useBrand();
  const [draft, setDraft] = useState<TenantBrandConfig>(brand);
  const [activeTab, setActiveTab] = useState<StudioTab>('preset');
  const [saving, setSaving] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(brand);
  }, [brand]);

  const updateDraft = (patch: Partial<TenantBrandConfig>) => {
    const next = { ...draft, ...patch };
    setDraft(next);
    // Live preview immediately updates CSS variables & shell
    setBrand(next);
  };

  const handleApplyPreset = (presetId: InstitutionPresetId) => {
    const preset = INSTITUTION_PRESETS[presetId];
    if (!preset) return;
    const next: TenantBrandConfig = {
      ...draft,
      presetId,
      primaryColor: preset.colors.primaryColor,
      secondaryColor: preset.colors.secondaryColor,
      accentColor: preset.colors.accentColor,
      headerBgColor: preset.colors.headerBgColor,
      terminology: { ...preset.terminology },
      enabledModules: { ...preset.enabledModules },
      customSettings: {
        ...draft.customSettings,
        defaultAcademicTermModel: preset.defaultTermModel,
        gradingScale: preset.defaultGradingScale,
      },
      accreditations:
        draft.accreditations.length === 0 ? [...preset.sampleAccreditations] : draft.accreditations,
    };
    setDraft(next);
    setBrand(next);
    setStatusBanner({
      type: 'success',
      text: `Applied "${preset.name}" preset to live preview. Click "Save & Publish" to persist.`,
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    const allowed = ['image/png', 'image/jpeg', 'image/webp', 'image/svg+xml'];
    if (!allowed.includes(file.type)) {
      setUploadError('Please upload a PNG, JPG, WebP, or SVG image.');
      return;
    }
    if (file.size > 250 * 1024) {
      setUploadError('Logo file must be 250 KB or smaller for fast offline-first loading.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : null;
      if (result) {
        updateDraft({ logoUrl: result });
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async () => {
    setSaving(true);
    setStatusBanner(null);
    const res = await saveBrand(draft);
    setSaving(false);
    if (res.ok) {
      setStatusBanner({ type: 'success', text: res.message });
    } else {
      setStatusBanner({ type: 'error', text: res.message });
    }
  };

  const handleReset = () => {
    const fresh = buildDefaultBrandConfig(draft.presetId || 'tvet_vocational');
    setDraft(fresh);
    setBrand(fresh);
    setStatusBanner({
      type: 'success',
      text: 'Reset preview to StratosCampus preset defaults. Click "Save & Publish" to persist.',
    });
  };

  const addAccreditation = () => {
    updateDraft({
      accreditations: [
        ...draft.accreditations,
        { code: 'ACCRED', name: 'New Accreditation Body', licenseNumber: '', category: '' },
      ],
    });
  };

  const updateAccreditation = (idx: number, field: string, value: string) => {
    const copy = [...draft.accreditations];
    copy[idx] = { ...copy[idx], [field]: value };
    updateDraft({ accreditations: copy });
  };

  const removeAccreditation = (idx: number) => {
    updateDraft({
      accreditations: draft.accreditations.filter((_, i) => i !== idx),
    });
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-700">
              <Sparkles size={13} style={{ color: draft.primaryColor }} />
              {PLATFORM_BRAND.productName} White-Label Studio
            </div>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900">
              Brand Identity, Terminology & Institution Settings
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              Adapt {PLATFORM_BRAND.productName} to your training institution in minutes. Switch institution presets, upload your emblem, customize colors, tailor vocabulary, and toggle modules — live across every portal and official document.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition"
            >
              <RotateCcw size={14} />
              Reset Preset Defaults
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              style={{ backgroundColor: draft.primaryColor }}
              className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition disabled:opacity-60"
            >
              <Save size={14} />
              {saving ? 'Publishing...' : 'Save & Publish Brand'}
            </button>
          </div>
        </div>

        {statusBanner && (
          <div
            className={`mt-4 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold ${
              statusBanner.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {statusBanner.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            <span>{statusBanner.text}</span>
          </div>
        )}

        {!canEdit && (
          <div className="mt-4 flex items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
            <ShieldCheck size={16} className="shrink-0 text-amber-700" />
            <span>
              <strong>Live Preview Mode:</strong> You can preview presets, colors, and terminology changes in real time. Sign in as an Institution Administrator to publish changes permanently to the database.
            </span>
          </div>
        )}
      </div>

      {/* Live Brand Preview Strip */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <Eye size={13} />
            Live Institutional Identity Preview
          </span>
          <span className="text-[11px] font-semibold text-slate-500">
            Preset: <strong className="text-slate-800">{INSTITUTION_PRESETS[draft.presetId]?.shortLabel}</strong>
          </span>
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Dark Header Preview */}
          <div
            className="rounded-xl p-4 text-white shadow-inner flex items-center justify-between gap-3"
            style={{ backgroundColor: draft.headerBgColor }}
          >
            <BrandLogo variant="horizontal" size="sm" brandOverride={draft} inverted />
            <span
              className="shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-bold text-white"
              style={{ backgroundColor: draft.primaryColor }}
            >
              {draft.terminology.admissionsLabel}
            </span>
          </div>
          {/* Letterhead Preview */}
          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <BrandLogo variant="letterhead" size="sm" brandOverride={draft} showAddress />
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {(
          [
            { id: 'preset', label: '1. Institution Preset & Identity', icon: Building2 },
            { id: 'visual', label: '2. Logo & Visual Theme', icon: Palette },
            { id: 'terminology', label: '3. Custom Terminology', icon: BookOpen },
            { id: 'modules', label: '4. Modules & Rules', icon: Layers },
            { id: 'regional', label: '5. Contact, Currency & Accreditations', icon: Globe },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={active ? { backgroundColor: draft.primaryColor, color: '#ffffff' } : undefined}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                active
                  ? 'shadow-sm'
                  : 'border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              <Icon size={14} />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: PRESET & IDENTITY */}
      {activeTab === 'preset' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
              Choose Your Training Institution Archetype
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              One click configures color palette, vocabulary, academic term model, grading scale, and recommended modules. You can fine-tune every setting afterwards.
            </p>
            <div className="mt-4 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {Object.values(INSTITUTION_PRESETS).map((preset) => {
                const selected = draft.presetId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleApplyPreset(preset.id)}
                    style={selected ? { borderColor: preset.colors.primaryColor } : undefined}
                    className={`text-left rounded-2xl border-2 p-4 transition hover:shadow-md ${
                      selected ? 'bg-slate-50/90 shadow-sm' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: preset.colors.primaryColor }} />
                        <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: preset.colors.secondaryColor }} />
                        <span className="h-3.5 w-3.5 rounded-full" style={{ backgroundColor: preset.colors.accentColor }} />
                      </div>
                      <span
                        className="rounded-full px-2.5 py-0.5 text-[10px] font-bold"
                        style={{
                          backgroundColor: `${preset.colors.primaryColor}18`,
                          color: preset.colors.primaryColor,
                        }}
                      >
                        {preset.badge}
                      </span>
                    </div>
                    <h3 className="mt-3 text-sm font-black text-slate-900">{preset.name}</h3>
                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">{preset.description}</p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        {preset.terminology.learnerPlural}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-700">
                        {preset.terminology.practicalModuleLabel}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-800 mb-4">
              Core Institutional Identity
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="gsb-label">Full Institution Name</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.institutionName}
                  onChange={(e) => updateDraft({ institutionName: e.target.value })}
                  placeholder="e.g., Horizon Technical & Vocational Training Institute"
                />
              </div>
              <div>
                <label className="gsb-label">Short Name / Acronym</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.shortName}
                  onChange={(e) => updateDraft({ shortName: e.target.value })}
                  placeholder="e.g., HTTI"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="gsb-label">Registered Legal Name</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.legalName}
                  onChange={(e) => updateDraft({ legalName: e.target.value })}
                />
              </div>
              <div>
                <label className="gsb-label">Institution Code</label>
                <input
                  type="text"
                  className="gsb-input font-mono uppercase"
                  value={draft.institutionCode}
                  onChange={(e) => updateDraft({ institutionCode: e.target.value.toUpperCase() })}
                />
              </div>
              <div className="sm:col-span-2">
                <label className="gsb-label">Public Tagline</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.tagline}
                  onChange={(e) => updateDraft({ tagline: e.target.value })}
                />
              </div>
              <div>
                <label className="gsb-label">Established Year</label>
                <input
                  type="number"
                  className="gsb-input"
                  value={draft.establishedYear}
                  onChange={(e) => updateDraft({ establishedYear: Number(e.target.value) || 2026 })}
                />
              </div>
              <div className="sm:col-span-3">
                <label className="gsb-label">Institutional Motto</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.motto}
                  onChange={(e) => updateDraft({ motto: e.target.value })}
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: VISUAL BRAND & LOGO */}
      {activeTab === 'visual' && (
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
                Institutional Logo / Emblem
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Upload your emblem (PNG, SVG, JPG, or WebP up to 250 KB) or provide an HTTPS logo URL. Leave blank to use the adaptive geometric {PLATFORM_BRAND.productName} emblem tinted in your colors.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4">
              <BrandLogo variant="icon" size="lg" brandOverride={draft} />
              <div className="flex-1 min-w-[200px] space-y-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 transition">
                  <Upload size={14} />
                  Upload Logo File
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleLogoUpload}
                    className="hidden"
                  />
                </label>
                {draft.logoUrl && (
                  <button
                    type="button"
                    onClick={() => updateDraft({ logoUrl: null })}
                    className="ml-2 inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 size={13} />
                    Remove Custom Logo
                  </button>
                )}
                {uploadError && <p className="text-xs font-semibold text-rose-600">{uploadError}</p>}
              </div>
            </div>

            <div>
              <label className="gsb-label">Or Logo URL (HTTPS / Local Path)</label>
              <input
                type="text"
                className="gsb-input"
                value={draft.logoUrl && !draft.logoUrl.startsWith('data:') ? draft.logoUrl : ''}
                onChange={(e) => updateDraft({ logoUrl: e.target.value.trim() || null })}
                placeholder="https://cdn.your-institute.edu/logo.png"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div>
              <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
                Color Palette & Theme Tokens
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Choose a curated commercial palette or pick exact brand hex codes. Changes apply live via CSS variables.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {CURATED_COLOR_PALETTES.map((pal) => (
                <button
                  key={pal.name}
                  type="button"
                  onClick={() =>
                    updateDraft({
                      primaryColor: pal.primaryColor,
                      secondaryColor: pal.secondaryColor,
                      accentColor: pal.accentColor,
                      headerBgColor: pal.headerBgColor,
                    })
                  }
                  className="rounded-xl border border-slate-200 p-2.5 text-left hover:border-slate-400 transition"
                >
                  <div className="flex gap-1 mb-1.5">
                    <span className="h-4 flex-1 rounded" style={{ backgroundColor: pal.primaryColor }} />
                    <span className="h-4 flex-1 rounded" style={{ backgroundColor: pal.secondaryColor }} />
                    <span className="h-4 flex-1 rounded" style={{ backgroundColor: pal.accentColor }} />
                  </div>
                  <span className="block truncate text-[11px] font-bold text-slate-700">{pal.name}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4">
              {(
                [
                  { key: 'primaryColor', label: 'Primary Brand Color' },
                  { key: 'secondaryColor', label: 'Secondary Color' },
                  { key: 'accentColor', label: 'Accent / Highlight' },
                  { key: 'headerBgColor', label: 'Header / Hero Dark' },
                ] as const
              ).map((c) => (
                <div key={c.key}>
                  <label className="gsb-label">{c.label}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={draft[c.key]}
                      onChange={(e) => updateDraft({ [c.key]: e.target.value })}
                      className="h-9 w-11 cursor-pointer rounded-lg border border-slate-300 bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={draft[c.key]}
                      onChange={(e) => updateDraft({ [c.key]: e.target.value })}
                      className="gsb-input font-mono uppercase"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: TERMINOLOGY */}
      {activeTab === 'terminology' && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
            Adaptive Institutional Vocabulary
          </h2>
          <p className="mt-1 text-xs text-slate-500 mb-5">
            Tailor navigation labels, portals, and official certificates so the platform speaks your institution’s exact language (e.g., Trainee vs. Student, Workshop & Practicals vs. Clinical Learning).
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ['learnerSingular', 'Learner (Singular)', 'Trainee / Student / Fellow'],
                ['learnerPlural', 'Learners (Plural)', 'Trainees / Students / Fellows'],
                ['instructorSingular', 'Instructor (Singular)', 'Trainer / Lecturer / Mentor'],
                ['instructorPlural', 'Instructors (Plural)', 'Trainers / Lecturers / Mentors'],
                ['programmeSingular', 'Programme (Singular)', 'Trade Programme / Degree'],
                ['programmePlural', 'Programmes (Plural)', 'Trade Programmes / Degrees'],
                ['cohortSingular', 'Cohort / Intake (Singular)', 'Intake / Cohort / Batch'],
                ['cohortPlural', 'Cohorts / Intakes (Plural)', 'Intakes / Cohorts / Batches'],
                ['campusSingular', 'Campus / Centre (Singular)', 'Training Centre / Campus'],
                ['campusPlural', 'Campuses / Centres (Plural)', 'Training Centres / Campuses'],
                ['practicalModuleLabel', 'Practical Module Name', 'Workshop & Practicals'],
                ['sponsorPortalLabel', 'Self-Service Portal Name', 'Trainee & Employer Portal'],
                ['commandCenterLabel', 'Command Header Subtitle', 'Training Command Centre'],
                ['admissionsLabel', 'Admissions Nav Label', 'Admissions & Intake'],
                ['officialSignatoryName', 'Default Document Signatory', 'Principal / Training Director'],
                ['officialSignatoryTitle', 'Default Signatory Office', 'Office of the Principal'],
              ] as const
            ).map(([field, label, placeholder]) => (
              <div key={field}>
                <label className="gsb-label">{label}</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.terminology[field]}
                  placeholder={placeholder}
                  onChange={(e) =>
                    updateDraft({
                      terminology: {
                        ...draft.terminology,
                        [field]: e.target.value,
                      },
                    })
                  }
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: MODULES & BUSINESS RULES */}
      {activeTab === 'modules' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
              Active Workspace Modules
            </h2>
            <p className="mt-1 text-xs text-slate-500 mb-4">
              Enable only the modules your training institution uses. Turning a module off cleanly hides it from the sidebar without deleting any records.
            </p>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {MODULE_META.map((mod) => {
                const enabled = draft.enabledModules[mod.key];
                return (
                  <label
                    key={mod.key}
                    className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-3.5 transition ${
                      enabled
                        ? 'border-slate-300 bg-white shadow-2xs'
                        : 'border-slate-200 bg-slate-50 opacity-70'
                    }`}
                  >
                    <div>
                      <span className="block text-xs font-bold text-slate-900">{mod.label}</span>
                      <span className="mt-0.5 block text-[11px] text-slate-500">{mod.description}</span>
                    </div>
                    <input
                      type="checkbox"
                      checked={enabled}
                      onChange={(e) =>
                        updateDraft({
                          enabledModules: {
                            ...draft.enabledModules,
                            [mod.key]: e.target.checked,
                          },
                        })
                      }
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-sky-700"
                    />
                  </label>
                );
              })}
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-800 mb-4 flex items-center gap-2">
              <Sliders size={15} />
              Academic Delivery & White-Label Controls
            </h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="gsb-label">Academic Term / Intake Model</label>
                <select
                  className="gsb-select"
                  value={draft.customSettings.defaultAcademicTermModel}
                  onChange={(e) =>
                    updateDraft({
                      customSettings: {
                        ...draft.customSettings,
                        defaultAcademicTermModel: e.target.value as any,
                      },
                    })
                  }
                >
                  <option value="MODULAR_COMPETENCY">Modular Competency-Based (TVET)</option>
                  <option value="TRIMESTER">Trimester (3 Terms / Year)</option>
                  <option value="SEMESTER">Semester (2 Semesters / Year)</option>
                  <option value="CONTINUOUS_COHORT">Continuous Rolling Cohorts</option>
                </select>
              </div>
              <div>
                <label className="gsb-label">Assessment & Grading Scale</label>
                <select
                  className="gsb-select"
                  value={draft.customSettings.gradingScale}
                  onChange={(e) =>
                    updateDraft({
                      customSettings: {
                        ...draft.customSettings,
                        gradingScale: e.target.value as any,
                      },
                    })
                  }
                >
                  <option value="COMPETENCY_BASED">Competent / Not Yet Competent (TVET CBET)</option>
                  <option value="PERCENTAGE">Percentage (0–100%)</option>
                  <option value="GPA_4">4.0 Cumulative GPA</option>
                  <option value="PASS_MERIT_DISTINCTION">Pass / Merit / Distinction</option>
                </select>
              </div>

              <div className="sm:col-span-2 grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ['enablePublicPortal', 'Enable Public Institutional Landing Page'],
                    ['enableOnlineApplications', 'Enable Self-Service Online Applications (/apply)'],
                    ['enableOfflineFirstSync', 'Enable Mobile Offline-First Queue & Sync'],
                    ['poweredByVisible', `Show "Powered by ${PLATFORM_BRAND.productName}" in Footer`],
                  ] as const
                ).map(([key, label]) => (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-xs font-semibold text-slate-800"
                  >
                    <span>{label}</span>
                    <input
                      type="checkbox"
                      checked={draft.customSettings[key]}
                      onChange={(e) =>
                        updateDraft({
                          customSettings: {
                            ...draft.customSettings,
                            [key]: e.target.checked,
                          },
                        })
                      }
                      className="h-4 w-4 rounded border-slate-300"
                    />
                  </label>
                ))}
              </div>

              <div className="sm:col-span-2">
                <label className="gsb-label">Custom Footer Notice</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.customSettings.footerText}
                  onChange={(e) =>
                    updateDraft({
                      customSettings: {
                        ...draft.customSettings,
                        footerText: e.target.value,
                      },
                    })
                  }
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: CONTACT, REGIONAL & ACCREDITATIONS */}
      {activeTab === 'regional' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-sm font-black uppercase tracking-wider text-slate-800 mb-4">
              Contact, Location & Regional Settings
            </h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              <div>
                <label className="gsb-label">Primary Email</label>
                <input
                  type="email"
                  className="gsb-input"
                  value={draft.email}
                  onChange={(e) => updateDraft({ email: e.target.value })}
                />
              </div>
              <div>
                <label className="gsb-label">Admissions Email</label>
                <input
                  type="email"
                  className="gsb-input"
                  value={draft.admissionsEmail}
                  onChange={(e) => updateDraft({ admissionsEmail: e.target.value })}
                />
              </div>
              <div>
                <label className="gsb-label">Support Phone</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.supportPhone}
                  onChange={(e) => updateDraft({ supportPhone: e.target.value })}
                />
              </div>
              <div>
                <label className="gsb-label">WhatsApp / Hotline</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.whatsapp}
                  onChange={(e) => updateDraft({ whatsapp: e.target.value })}
                />
              </div>
              <div>
                <label className="gsb-label">Website URL</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.websiteUrl}
                  onChange={(e) => updateDraft({ websiteUrl: e.target.value })}
                />
              </div>
              <div>
                <label className="gsb-label">City</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.city}
                  onChange={(e) => updateDraft({ city: e.target.value })}
                />
              </div>
              <div>
                <label className="gsb-label">Region / Province / State</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.region}
                  onChange={(e) => updateDraft({ region: e.target.value })}
                />
              </div>
              <div>
                <label className="gsb-label">Country</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.country}
                  onChange={(e) => updateDraft({ country: e.target.value })}
                />
              </div>
              <div>
                <label className="gsb-label">Currency Code & Symbol</label>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    className="gsb-input uppercase font-mono"
                    value={draft.currency}
                    onChange={(e) => updateDraft({ currency: e.target.value.toUpperCase() })}
                    placeholder="ZMW / USD"
                  />
                  <input
                    type="text"
                    className="gsb-input"
                    value={draft.currencySymbol}
                    onChange={(e) => updateDraft({ currencySymbol: e.target.value })}
                    placeholder="K / $"
                  />
                </div>
              </div>
              <div className="sm:col-span-2 lg:col-span-3">
                <label className="gsb-label">Physical Campus / Headquarters Address</label>
                <input
                  type="text"
                  className="gsb-input"
                  value={draft.address}
                  onChange={(e) => updateDraft({ address: e.target.value })}
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-black uppercase tracking-wider text-slate-800">
                  Accreditations & Quality Regulators
                </h2>
                <p className="text-xs text-slate-500">
                  Displayed on your public portal, admissions brochures, and verifiable certificates.
                </p>
              </div>
              <button
                type="button"
                onClick={addAccreditation}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50"
              >
                <Plus size={14} />
                Add Accreditation
              </button>
            </div>
            <div className="space-y-3">
              {draft.accreditations.map((acc, idx) => (
                <div
                  key={`${acc.code}-${idx}`}
                  className="grid gap-3 sm:grid-cols-12 items-center rounded-xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <input
                    type="text"
                    className="gsb-input sm:col-span-2 font-mono uppercase"
                    value={acc.code}
                    onChange={(e) => updateAccreditation(idx, 'code', e.target.value)}
                    placeholder="Code"
                  />
                  <input
                    type="text"
                    className="gsb-input sm:col-span-4"
                    value={acc.name}
                    onChange={(e) => updateAccreditation(idx, 'name', e.target.value)}
                    placeholder="Accrediting Body Name"
                  />
                  <input
                    type="text"
                    className="gsb-input sm:col-span-3"
                    value={acc.licenseNumber || ''}
                    onChange={(e) => updateAccreditation(idx, 'licenseNumber', e.target.value)}
                    placeholder="License / Reg No."
                  />
                  <input
                    type="text"
                    className="gsb-input sm:col-span-2"
                    value={acc.category || ''}
                    onChange={(e) => updateAccreditation(idx, 'category', e.target.value)}
                    placeholder="Scope"
                  />
                  <button
                    type="button"
                    onClick={() => removeAccreditation(idx)}
                    aria-label="Remove accreditation"
                    className="sm:col-span-1 grid h-9 w-9 place-items-center rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              ))}
              {draft.accreditations.length === 0 && (
                <p className="text-xs text-slate-500 italic">
                  No accreditations configured yet. Click &ldquo;Add Accreditation&rdquo; to display quality seals.
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
