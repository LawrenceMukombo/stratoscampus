'use client';

// src/components/admin/LicensingConsole.tsx
// StratosCampus Commercial Licensing, Entitlements, Key Activation & Vendor Key Issuance

import React, { useEffect, useState } from 'react';
import {
  KeyRound,
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Users,
  Building2,
  Crown,
  Copy,
  Check,
  RefreshCw,
  CalendarClock,
  Lock,
} from 'lucide-react';
import {
  BillingCycleKey,
  CommercialPlanDefinition,
  CommercialTierKey,
  PUBLIC_COMMERCIAL_TIERS,
  TenantLicenseState,
  buildDefaultTrialLicense,
} from '@/lib/licensing';
import { PLATFORM_BRAND } from '@/lib/branding';
import { useBrand } from '@/components/branding/BrandProvider';

function formatCap(cap: number): string {
  return cap < 0 ? 'Unlimited' : cap.toLocaleString();
}

function usagePercent(current: number, cap: number): number {
  if (cap <= 0) return 10;
  return Math.min(100, Math.round((current / cap) * 100));
}

export function LicensingConsole() {
  const { brand, t } = useBrand();
  const [license, setLicense] = useState<TenantLicenseState>(buildDefaultTrialLicense());
  const [plans, setPlans] = useState<CommercialPlanDefinition[]>(PUBLIC_COMMERCIAL_TIERS);
  const [canManage, setCanManage] = useState(false);
  const [canIssueKeys, setCanIssueKeys] = useState(false);
  const [loading, setLoading] = useState(true);

  const [billingCycle, setBillingCycle] = useState<BillingCycleKey>('ANNUAL');
  const [currencyView, setCurrencyView] = useState<'USD' | 'ZMW'>('USD');
  const [activationKey, setActivationKey] = useState('');
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Vendor License Key Generator (Platform Super Admin)
  const [issueOrgCode, setIssueOrgCode] = useState('*');
  const [issueTier, setIssueTier] = useState<CommercialTierKey>('PROFESSIONAL');
  const [issueDays, setIssueDays] = useState(365);
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState(false);

  const loadLicense = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/licensing', { cache: 'no-store' });
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setLicense(json.data);
          if (Array.isArray(json.plans)) setPlans(json.plans);
          setCanManage(Boolean(json.canManage));
          setCanIssueKeys(Boolean(json.canIssueKeys));
        }
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadLicense();
  }, []);

  const handleActivateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activationKey.trim()) return;
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch('/api/licensing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'activate', licenseKey: activationKey.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setBanner({ type: 'error', text: json.message || 'License activation failed.' });
      } else {
        setLicense(json.data);
        setActivationKey('');
        setBanner({ type: 'success', text: json.message });
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err?.message || 'Network error while activating license.' });
    } finally {
      setBusy(false);
    }
  };

  const handleSwitchPlan = async (tier: CommercialTierKey) => {
    setBusy(true);
    setBanner(null);
    try {
      const res = await fetch('/api/licensing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'switch_plan', tier, billingCycle }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setBanner({ type: 'error', text: json.message || 'Unable to update subscription plan.' });
      } else {
        setLicense(json.data);
        setBanner({ type: 'success', text: json.message });
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err?.message || 'Network error updating plan.' });
    } finally {
      setBusy(false);
    }
  };

  const handleIssueKey = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setBanner(null);
    setGeneratedKey(null);
    try {
      const res = await fetch('/api/licensing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'issue',
          orgCode: issueOrgCode.trim() || '*',
          tier: issueTier,
          billingCycle,
          durationDays: Number(issueDays) || 365,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setBanner({ type: 'error', text: json.message || 'Unable to generate license key.' });
      } else {
        setGeneratedKey(json.data.licenseKey);
        setBanner({ type: 'success', text: 'Signed commercial license key generated successfully.' });
      }
    } catch (err: any) {
      setBanner({ type: 'error', text: err?.message || 'Network error issuing key.' });
    } finally {
      setBusy(false);
    }
  };

  const handleCopyKey = async () => {
    if (!generatedKey) return;
    try {
      await navigator.clipboard.writeText(generatedKey);
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } catch {}
  };

  const statusTone =
    license.status === 'ACTIVE'
      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
      : license.status === 'TRIAL'
        ? 'border-sky-200 bg-sky-50 text-sky-800'
        : license.status === 'GRACE_PERIOD'
          ? 'border-amber-200 bg-amber-50 text-amber-800'
          : 'border-rose-200 bg-rose-50 text-rose-800';

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-700">
              <Crown size={13} style={{ color: brand.primaryColor }} />
              {PLATFORM_BRAND.productName} Commercial Licensing
            </div>
            <h1 className="mt-2 text-2xl font-black tracking-tight text-slate-900">
              Subscription, Quotas & License Activation
            </h1>
            <p className="mt-1 text-sm text-slate-600 max-w-2xl">
              Manage your commercial institution license, monitor active {t.learnerPlural.toLowerCase()} and {t.campusPlural.toLowerCase()} against plan entitlements, or activate an offline-verifiable signed license key.
            </p>
          </div>
          <button
            type="button"
            onClick={loadLicense}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50 transition self-start"
          >
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
            Refresh Status
          </button>
        </div>

        {banner && (
          <div
            className={`mt-4 flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold ${
              banner.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : 'border-rose-200 bg-rose-50 text-rose-800'
            }`}
          >
            {banner.type === 'success' ? <CheckCircle2 size={16} /> : <AlertTriangle size={16} />}
            <span>{banner.text}</span>
          </div>
        )}
      </div>

      {/* Active License Summary + Key Activation */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Active Institutional License
              </p>
              <h2 className="mt-0.5 text-xl font-black text-slate-900">{license.planName}</h2>
              <p className="text-xs font-mono text-slate-500 mt-0.5">
                ID: {license.licenseId} • Org: {license.orgCode}
              </p>
            </div>
            <span className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-black ${statusTone}`}>
              <ShieldCheck size={14} />
              {license.status.replace('_', ' ')}
            </span>
          </div>

          {/* Quotas */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <Users size={14} style={{ color: brand.primaryColor }} />
                  Active {t.learnerPlural}
                </span>
                <span>
                  {license.usage.activeLearners.toLocaleString()} / {formatCap(license.maxActiveLearners)}
                </span>
              </div>
              <div className="mt-2.5 h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${usagePercent(license.usage.activeLearners, license.maxActiveLearners)}%`,
                    backgroundColor: brand.primaryColor,
                  }}
                />
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <Building2 size={14} style={{ color: brand.secondaryColor }} />
                  Active {t.campusPlural}
                </span>
                <span>
                  {license.usage.campuses} / {formatCap(license.maxCampuses)}
                </span>
              </div>
              <div className="mt-2.5 h-2 rounded-full bg-slate-200 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all"
                  style={{
                    width: `${usagePercent(license.usage.campuses, license.maxCampuses)}%`,
                    backgroundColor: brand.secondaryColor,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 text-xs">
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="text-[10px] font-bold uppercase text-slate-500 flex items-center gap-1">
                <CalendarClock size={12} /> Valid Until
              </p>
              <p className="mt-1 font-black text-slate-900">
                {new Date(license.expiresAt).toLocaleDateString('en-GB', {
                  day: '2-digit',
                  month: 'short',
                  year: 'numeric',
                })}
              </p>
              <p className="text-[11px] text-slate-500">{license.daysRemaining} days remaining</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="text-[10px] font-bold uppercase text-slate-500">Billing Cycle</p>
              <p className="mt-1 font-black text-slate-900">{license.billingCycle}</p>
              <p className="text-[11px] text-slate-500">Auto-renew: {license.autoRenew ? 'On' : 'Off'}</p>
            </div>
            <div className="rounded-xl border border-slate-200 p-3">
              <p className="text-[10px] font-bold uppercase text-slate-500">Full White-Label</p>
              <p className="mt-1 font-black text-slate-900">
                {license.whiteLabelRemovable ? 'Unlocked' : 'Standard'}
              </p>
              <p className="text-[11px] text-slate-500">
                {license.whiteLabelRemovable ? 'Powered-by removable' : 'Upgrade to remove badge'}
              </p>
            </div>
          </div>
        </div>

        {/* Activate Signed License Key */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-sm font-black text-slate-900">
              <KeyRound size={17} style={{ color: brand.primaryColor }} />
              Activate Signed License Key
            </div>
            <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
              Paste your cryptographically signed <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px]">STRATOS-...</code> license key to unlock commercial capacity, white-label branding, and offline-verifiable entitlements.
            </p>

            <form onSubmit={handleActivateKey} className="mt-4 space-y-3">
              <div>
                <label className="gsb-label">Commercial License Key</label>
                <textarea
                  rows={3}
                  className="gsb-textarea font-mono text-[11px]"
                  value={activationKey}
                  onChange={(e) => setActivationKey(e.target.value)}
                  placeholder="STRATOS-eyJsaWNlbnNlSWQiOiJ..."
                />
              </div>
              <button
                type="submit"
                disabled={busy || !activationKey.trim()}
                style={{ backgroundColor: brand.primaryColor }}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:opacity-95 transition disabled:opacity-50"
              >
                <ShieldCheck size={15} />
                {busy ? 'Verifying Signature...' : 'Verify & Activate License Key'}
              </button>
            </form>
          </div>

          {license.licenseKeyMasked && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3 text-[11px] text-slate-600">
              <span className="font-bold text-slate-800">Installed Key:</span>{' '}
              <code className="font-mono">{license.licenseKeyMasked}</code>
            </div>
          )}
        </div>
      </div>

      {/* Commercial Plans Comparison */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
          <div>
            <h2 className="text-base font-black text-slate-900">
              Commercial Licensing Plans
            </h2>
            <p className="text-xs text-slate-500">
              Scale seamlessly from a single vocational centre to a national multi-campus training network.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
              {(['MONTHLY', 'ANNUAL'] as const).map((cycle) => (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => setBillingCycle(cycle)}
                  className={`rounded-lg px-3 py-1.5 transition ${
                    billingCycle === cycle ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {cycle === 'ANNUAL' ? 'Annual (Save 17%)' : 'Monthly'}
                </button>
              ))}
            </div>
            <div className="inline-flex rounded-xl border border-slate-200 bg-slate-100 p-1 text-xs font-bold">
              {(['USD', 'ZMW'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setCurrencyView(curr)}
                  className={`rounded-lg px-2.5 py-1.5 transition ${
                    currencyView === curr ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {plans.map((plan) => {
            const isCurrent = license.tier === plan.tier;
            const price =
              currencyView === 'USD'
                ? billingCycle === 'ANNUAL'
                  ? `$${plan.annualPriceUSD.toLocaleString()}/yr`
                  : `$${plan.monthlyPriceUSD.toLocaleString()}/mo`
                : billingCycle === 'ANNUAL'
                  ? `ZMW ${plan.annualPriceZMW.toLocaleString()}/yr`
                  : `ZMW ${plan.monthlyPriceZMW.toLocaleString()}/mo`;

            return (
              <div
                key={plan.tier}
                style={isCurrent ? { borderColor: brand.primaryColor } : undefined}
                className={`flex flex-col justify-between rounded-2xl border-2 p-5 transition ${
                  isCurrent ? 'bg-slate-50/80 shadow-sm' : 'border-slate-200 bg-white'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-black text-slate-900">{plan.name}</h3>
                    {plan.badge && (
                      <span
                        className="rounded-full px-2 py-0.5 text-[10px] font-black"
                        style={{
                          backgroundColor: `${brand.primaryColor}16`,
                          color: brand.primaryColor,
                        }}
                      >
                        {plan.badge}
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-[11px] text-slate-500">{plan.tagline}</p>
                  <p className="mt-4 text-2xl font-black text-slate-900">{price}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{plan.supportSla}</p>

                  <ul className="mt-4 space-y-2 border-t border-slate-100 pt-4">
                    {plan.highlights.map((h, i) => (
                      <li key={i} className="flex items-start gap-2 text-xs text-slate-700">
                        <CheckCircle2
                          size={14}
                          className="mt-0.5 shrink-0"
                          style={{ color: brand.secondaryColor }}
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={busy || isCurrent || !canManage}
                  onClick={() => handleSwitchPlan(plan.tier)}
                  style={!isCurrent && canManage ? { backgroundColor: brand.primaryColor } : undefined}
                  className={`mt-5 w-full rounded-xl px-4 py-2.5 text-xs font-bold transition ${
                    isCurrent
                      ? 'border border-slate-300 bg-white text-slate-500 cursor-default'
                      : canManage
                        ? 'text-white shadow-sm hover:opacity-95'
                        : 'border border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {isCurrent ? 'Current Active Plan' : canManage ? `Select ${plan.name}` : 'Admin Sign-In Required'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Vendor License Key Generator (Platform Super Admin Only) */}
      {canIssueKeys && (
        <div className="rounded-2xl border border-slate-200 bg-slate-900 text-white p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-black">
            <Sparkles size={16} style={{ color: brand.accentColor }} />
            Vendor Commercial License Key Generator (Platform Super Admin)
          </div>
          <p className="mt-1 text-xs text-slate-300">
            Issue offline-verifiable HMAC-SHA256 signed license keys for client training institutions. Use <code className="rounded bg-white/10 px-1.5 py-0.5 font-mono">*</code> as Org Code for an unbound commercial key.
          </p>

          <form onSubmit={handleIssueKey} className="mt-4 grid gap-3 sm:grid-cols-4 items-end">
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                Client Org Code
              </label>
              <input
                type="text"
                value={issueOrgCode}
                onChange={(e) => setIssueOrgCode(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs font-mono text-white"
                placeholder="* or CLIENT-CODE"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                License Tier
              </label>
              <select
                value={issueTier}
                onChange={(e) => setIssueTier(e.target.value as CommercialTierKey)}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white"
              >
                {plans.map((p) => (
                  <option key={p.tier} value={p.tier}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[11px] font-bold uppercase text-slate-300 mb-1">
                Duration (Days)
              </label>
              <input
                type="number"
                min={7}
                max={1825}
                value={issueDays}
                onChange={(e) => setIssueDays(Number(e.target.value))}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-xs text-white"
              />
            </div>
            <button
              type="submit"
              disabled={busy}
              style={{ backgroundColor: brand.accentColor }}
              className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-xs font-black text-white hover:opacity-95 transition"
            >
              <Lock size={14} />
              Generate Signed Key
            </button>
          </form>

          {generatedKey && (
            <div className="mt-4 rounded-xl border border-white/15 bg-black/40 p-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400">
                  Generated Signed License Key
                </span>
                <button
                  type="button"
                  onClick={handleCopyKey}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-white/20"
                >
                  {copiedKey ? <Check size={13} /> : <Copy size={13} />}
                  {copiedKey ? 'Copied!' : 'Copy Key'}
                </button>
              </div>
              <code className="block break-all font-mono text-[11px] text-slate-200">
                {generatedKey}
              </code>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
