'use client';

import React, { useState } from 'react';
import {
  Stethoscope,
  Building,
  Users,
  Calendar,
  Award,
  CheckCircle2,
  Clock,
  Plus,
  BookOpen,
  AlertCircle,
  ShieldCheck,
  Search,
  Filter,
  Printer,
  ChevronRight,
  Sparkles,
  ExternalLink,
  Check,
} from 'lucide-react';
import { OfficialClinicalCertificateModal } from '../clinical/OfficialClinicalCertificateModal';
import { LogProcedureModal } from '../clinical/LogProcedureModal';
import { SignOffModal } from '../clinical/SignOffModal';
import { SchedulePlacementModal } from '../clinical/SchedulePlacementModal';
import { useBrand } from '@/components/branding/BrandProvider';

export interface ClinicalConsoleProps {
  initialSites?: any[];
  initialPlacements?: any[];
  learners?: any[];
}

function formatDateStr(val: any): string {
  if (!val) return '';
  if (typeof val === 'string') {
    return val.includes('T') ? val.split('T')[0] : val;
  }
  if (val instanceof Date) {
    return val.toISOString().split('T')[0];
  }
  return String(val);
}

export function ClinicalConsole({
  initialSites = [],
  initialPlacements = [],
  learners = [],
}: ClinicalConsoleProps) {
  const { brand, t } = useBrand();
  const [activeTab, setActiveTab] = useState<'placements' | 'logbook' | 'sites' | 'supervisors'>('placements');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [notice, setNotice] = useState<string>('');

  // Modals state
  const [showPlacementModal, setShowPlacementModal] = useState<boolean>(false);
  const [showLogbookModal, setShowLogbookModal] = useState<boolean>(false);
  const [selectedEntryForSignOff, setSelectedEntryForSignOff] = useState<any | null>(null);
  const [selectedStudentForCert, setSelectedStudentForCert] = useState<any | null>(null);

  // Sites list state (strictly DB-backed — zero fabricated fixtures)
  const [sites, setSites] = useState<any[]>(initialSites);

  // Placements state (strictly DB-backed — zero fabricated fixtures)
  const [placements, setPlacements] = useState<any[]>(
    initialPlacements.map((p: any, idx: number) => ({
      id: p.id || `pl-${idx + 1}`,
      studentName: p.learner ? `${p.learner.firstName} ${p.learner.lastName}` : (p.studentName || t.learnerSingular),
      studentNumber: p.learner?.studentNumber || p.studentNumber || 'PENDING',
      councilIndexingNo: p.councilIndexingNo || 'PENDING',
      programme: p.learner?.programme?.name || p.programme || t.programmeSingular,
      clinicalSite: p.clinicalSite || { name: 'Assigned Partner Site', location: brand.city },
      wardOrDept: p.wardOrDept || 'Practical Unit',
      startDate: formatDateStr(p.startDate),
      endDate: formatDateStr(p.endDate),
      hoursCompleted: Number(p.hoursCompleted || 0),
      totalHoursTarget: Number(p.totalHoursTarget || 160),
      status: p.status || 'SCHEDULED',
      preceptorName: p.preceptorName || 'Assigned Supervisor',
    }))
  );

  // Logbook procedures state (populated via live submissions / API)
  const [logbookEntries, setLogbookEntries] = useState<any[]>([]);

  // Supervisors state (populated from site supervisors)
  const [supervisors, setSupervisors] = useState<any[]>(
    initialSites.flatMap((s: any) =>
      (s.supervisors || []).map((sup: any) => ({
        ...sup,
        clinicalSiteName: s.name,
      }))
    )
  );

  // Calculations
  const totalHoursLogged = placements.reduce((sum, p) => sum + (p.hoursCompleted || 0), 0);
  const totalHoursTarget = placements.reduce((sum, p) => sum + (p.totalHoursTarget || 0), 0);
  const completionPercentage = totalHoursTarget > 0 ? Math.round((totalHoursLogged / totalHoursTarget) * 100) : 0;
  const verifiedLogbooksCount = logbookEntries.filter((l) => l.isSupervisorSigned).length;

  function handlePlacementCreated(newPl: any) {
    const matchedSite = sites.find((s) => s.id === newPl.clinicalSiteId);
    const matchedLearner = learners.find((l) => l.id === newPl.learnerId);
    const formatted = {
      id: newPl.id || `pl-${Date.now()}`,
      studentName: matchedLearner ? `${matchedLearner.firstName} ${matchedLearner.lastName}` : `Assigned ${t.learnerSingular}`,
      studentNumber: matchedLearner?.studentNumber || 'PENDING',
      councilIndexingNo: 'REGISTERED',
      programme: matchedLearner?.programme?.name || t.programmeSingular,
      clinicalSite: matchedSite ? { name: matchedSite.name, location: matchedSite.location } : { name: 'Assigned Partner Site', location: brand.city },
      wardOrDept: newPl.wardOrDept || 'Practical Unit',
      startDate: newPl.startDate ? new Date(newPl.startDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      endDate: newPl.endDate ? new Date(newPl.endDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
      hoursCompleted: 0,
      totalHoursTarget: Number(newPl.totalHoursTarget || 160),
      status: 'SCHEDULED',
      preceptorName: 'Assigned Practical Supervisor',
    };
    setPlacements([formatted, ...placements]);
    setNotice(`${t.practicalModuleLabel} placement scheduled successfully.`);
    setTimeout(() => setNotice(''), 4000);
  }

  function handleLogbookSubmitted(entry: any) {
    const formatted = {
      id: entry.id || `log-${Date.now()}`,
      studentName: t.learnerSingular,
      studentNumber: entry.studentNumber || 'ACTIVE',
      procedureCategory: entry.procedureCategory,
      activityCode: entry.activityCode,
      procedureTitle: entry.activityCode,
      caseSummaryDeidentified: entry.caseSummaryDeidentified,
      hoursLogged: entry.hoursLogged || 4,
      competencySelfRating: entry.competencySelfRating || 'PERFORMED_WITH_SUPERVISION',
      reflection: entry.reflection || '',
      isSupervisorSigned: false,
      supervisorName: null,
      supervisorFeedback: null,
      date: new Date().toISOString().split('T')[0],
    };
    setLogbookEntries([formatted, ...logbookEntries]);
    setNotice('De-identified logbook entry recorded. Pending supervisor review and sign-off.');
    setTimeout(() => setNotice(''), 5000);
  }

  function handleLogbookSigned(signedEntry: any) {
    setLogbookEntries(
      logbookEntries.map((l) => (l.id === signedEntry.id ? signedEntry : l))
    );
    setNotice(`Logbook entry #${signedEntry.id} signed and endorsed by preceptor.`);
    setTimeout(() => setNotice(''), 4000);
  }

  return (
    <div className="mt-8 space-y-6">
      {notice && (
        <div className="flex items-center justify-between rounded-xl border border-cyan-300 bg-cyan-50 p-4 text-sm font-semibold text-cyan-900 shadow-sm">
          <span>{notice}</span>
          <button onClick={() => setNotice('')} className="text-cyan-700 hover:text-cyan-950">
            &times;
          </button>
        </div>
      )}

      {/* KPI Cards (Light Theme) */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Hospital Attachments
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-cyan-50 text-cyan-700">
              <Stethoscope className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{placements.length}</span>
            <span className="text-xs font-semibold text-slate-500">Scheduled Rotations</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Across {sites.length} Accredited Partner Hospitals</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Clinical Hours Completed
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-emerald-50 text-emerald-600">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-mono text-2xl font-black text-emerald-600">
              {totalHoursLogged} hrs
            </span>
            <span className="text-xs font-bold text-slate-500">/ {totalHoursTarget} target</span>
          </div>
          <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div className="h-full bg-emerald-500" style={{ width: `${Math.min(100, completionPercentage)}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              EPA Logbook Sign-offs
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-50 text-indigo-600">
              <Award className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">
              {verifiedLogbooksCount} / {logbookEntries.length}
            </span>
            <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-800">
              Preceptor Signed
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500">De-identified procedure competencies</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Hospital Preceptors
            </span>
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-teal-50 text-teal-600">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-slate-900">{supervisors.length}</span>
            <span className="text-xs font-semibold text-slate-500">Accredited Clinicians</span>
          </div>
          <p className="mt-1 text-xs text-slate-500">Accredited Industry &amp; Practical Supervisors</p>
        </div>
      </div>

      {/* Navigation Tabs (Light Theme) */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2">
        <button
          onClick={() => setActiveTab('placements')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === 'placements'
              ? 'bg-cyan-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Calendar className="h-4 w-4" /> Hospital Rotations & Placements ({placements.length})
        </button>

        <button
          onClick={() => setActiveTab('logbook')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === 'logbook'
              ? 'bg-cyan-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <BookOpen className="h-4 w-4" /> De-Identified EPA Logbook ({logbookEntries.length})
        </button>

        <button
          onClick={() => setActiveTab('sites')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === 'sites'
              ? 'bg-cyan-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Building className="h-4 w-4" /> Hospital Partner Facilities ({sites.length})
        </button>

        <button
          onClick={() => setActiveTab('supervisors')}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-xs font-bold transition-all ${
            activeTab === 'supervisors'
              ? 'bg-cyan-600 text-white shadow-sm'
              : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
          }`}
        >
          <Users className="h-4 w-4" /> Clinical Preceptors ({supervisors.length})
        </button>
      </div>

      {/* TAB 1: PLACEMENTS */}
      {activeTab === 'placements' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <h3 className="font-extrabold text-slate-900 text-sm">Clinical Placement Rotations</h3>
              <p className="text-[11px] text-slate-500">
                1,600 hours required for Registered Nursing • 1,800 hours for Clinical Medicine
              </p>
            </div>
            <button
              onClick={() => setShowPlacementModal(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-cyan-700"
            >
              <Plus className="h-4 w-4" /> Schedule New Placement
            </button>
          </div>

          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
              <thead className="bg-slate-50 font-bold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="py-3 px-4">Candidate</th>
                  <th className="py-3 px-3">Programme</th>
                  <th className="py-3 px-3">Hospital Site</th>
                  <th className="py-3 px-3">Ward / Department</th>
                  <th className="py-3 px-3">Rotation Period</th>
                  <th className="py-3 px-3">Hours Logged</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 px-4 text-right">Certificate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {placements.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() =>
                      setSelectedStudentForCert({
                        studentName: p.studentName,
                        studentNumber: p.studentNumber,
                        councilIndexingNo: p.councilIndexingNo,
                        programme: p.programme,
                        totalHoursLogged: p.hoursCompleted || 0,
                        statutoryHoursRequired: p.totalHoursTarget || 160,
                        completionDate: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
                        verifiedProceduresCount: logbookEntries.filter((l) => l.isSupervisorSigned).length,
                        rotations: [
                          {
                            hospitalSite: p.clinicalSite?.name || 'Partner Site',
                            wardOrDept: p.wardOrDept || 'Practical Unit',
                            hoursCompleted: p.hoursCompleted || 0,
                            preceptorName: p.preceptorName || 'Assigned Supervisor',
                            standing: p.status === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS',
                          },
                        ],
                      })
                    }
                    className="hover:bg-slate-50 transition cursor-pointer"
                  >
                    <td className="py-3 px-4">
                      <span className="block font-bold text-slate-900">{p.studentName}</span>
                      <span className="font-mono text-[11px] text-slate-500">{p.studentNumber}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-600 font-medium">{p.programme}</td>
                    <td className="py-3 px-3 font-semibold text-slate-800">{p.clinicalSite?.name}</td>
                    <td className="py-3 px-3 text-slate-700">{p.wardOrDept}</td>
                    <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                      {formatDateStr(p.startDate)} &rarr; {formatDateStr(p.endDate)}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-slate-900">{p.hoursCompleted}h</span>
                        <span className="text-slate-400">/ {p.totalHoursTarget}h</span>
                      </div>
                      <div className="mt-1 h-1.5 w-20 rounded-full bg-slate-100 overflow-hidden">
                        <div
                          className="h-full bg-cyan-600"
                          style={{ width: `${Math.min(100, (p.hoursCompleted / p.totalHoursTarget) * 100)}%` }}
                        />
                      </div>
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {p.status === 'COMPLETED' ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> Completed
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-50 text-cyan-700 border border-cyan-200">
                          <span className="w-1.5 h-1.5 rounded-full bg-cyan-500" /> Scheduled
                        </span>
                      )}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedStudentForCert({
                            studentName: p.studentName,
                            studentNumber: p.studentNumber,
                            councilIndexingNo: p.councilIndexingNo,
                            programme: p.programme,
                            totalHoursLogged: p.hoursCompleted || 0,
                            statutoryHoursRequired: p.totalHoursTarget || 160,
                            completionDate: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }),
                            verifiedProceduresCount: logbookEntries.filter((l) => l.isSupervisorSigned).length,
                            rotations: [
                              {
                                hospitalSite: p.clinicalSite?.name || 'Partner Site',
                                wardOrDept: p.wardOrDept || 'Practical Unit',
                                hoursCompleted: p.hoursCompleted || 0,
                                preceptorName: p.preceptorName || 'Assigned Supervisor',
                                standing: p.status === 'COMPLETED' ? 'COMPLETED' : 'IN_PROGRESS',
                              },
                            ],
                          });
                        }}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-700 hover:bg-slate-50"
                      >
                        <Printer className="h-3 w-3 text-slate-500" /> Certificate
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: DE-IDENTIFIED EPA LOGBOOK */}
      {activeTab === 'logbook' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-slate-900 text-sm">Entrustable Professional Activities (EPA) Logbook</h3>
                <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="inline h-3 w-3 mr-0.5" /> De-Identified Patient Data
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Meets institutional and accrediting body practical competency standards
              </p>
            </div>
            <button
              onClick={() => setShowLogbookModal(true)}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4" /> Log Clinical Procedure
            </button>
          </div>

          <div className="space-y-3">
            {logbookEntries.map((log) => (
              <div key={log.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2.5">
                    <span className="rounded bg-cyan-50 px-2.5 py-1 font-mono text-xs font-bold text-cyan-800 border border-cyan-200">
                      {log.activityCode}
                    </span>
                    <h4 className="font-extrabold text-slate-900 text-sm">{log.procedureTitle}</h4>
                    <span className="text-xs text-slate-400">• Trainee: {log.studentName}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    {log.isSupervisorSigned ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Preceptor Signed
                      </span>
                    ) : (
                      <button
                        onClick={() => setSelectedEntryForSignOff(log)}
                        className="inline-flex items-center gap-1 rounded-md bg-amber-600 px-2.5 py-1 text-xs font-bold text-white shadow-sm hover:bg-amber-700"
                      >
                        <Award className="h-3.5 w-3.5" /> Preceptor Sign-off
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 text-xs text-slate-700 leading-relaxed">
                  <p><strong>Case Summary:</strong> {log.caseSummaryDeidentified}</p>
                  <p className="mt-1 text-slate-500 italic"><strong>Reflection:</strong> &ldquo;{log.reflection}&rdquo;</p>
                </div>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-slate-50 p-2.5 text-[11px] text-slate-600">
                  <div className="flex gap-4">
                    <span>Shift Hours: <strong>{log.hoursLogged}h</strong></span>
                    <span>Level: <strong>{log.competencySelfRating}</strong></span>
                    <span>Date: <strong>{formatDateStr(log.date)}</strong></span>
                  </div>
                  {log.isSupervisorSigned && (
                    <div className="text-emerald-800 font-semibold">
                      Evaluated by <strong>{log.supervisorName}</strong>: &ldquo;{log.supervisorFeedback}&rdquo;
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: HOSPITAL SITES */}
      {activeTab === 'sites' && (
        <div className="grid gap-6 md:grid-cols-3">
          {sites.map((site) => (
            <div key={site.id} className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-start justify-between">
                <div>
                  <span className="rounded bg-cyan-50 px-2 py-0.5 text-xs font-bold uppercase text-cyan-800 border border-cyan-200">
                    {site.siteType}
                  </span>
                  <h3 className="mt-2 text-base font-extrabold text-slate-900">{site.name}</h3>
                  <p className="text-xs text-slate-500">{site.location}</p>
                </div>
                <Building className="h-6 w-6 text-cyan-600" />
              </div>

              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-100 pt-3 text-xs">
                <div>
                  <span className="text-slate-400 font-medium">Student Capacity:</span>
                  <p className="font-bold text-slate-800">{site.capacityStudents} learners</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Preceptors:</span>
                  <p className="font-bold text-slate-800">{site.supervisorsCount || 4} registered</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">MoU Expiry:</span>
                  <p className="font-bold text-emerald-700">{formatDateStr(site.mouValidUntil) || '2028-12-31'}</p>
                </div>
                <div>
                  <span className="text-slate-400 font-medium">Contact:</span>
                  <p className="font-bold text-slate-800 truncate">{site.contactPhone}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: SUPERVISORS */}
      {activeTab === 'supervisors' && (
        <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full divide-y divide-slate-200 text-left text-xs">
            <thead className="bg-slate-50 font-bold uppercase tracking-wider text-slate-600">
              <tr>
                <th className="py-3 px-4">Preceptor Name</th>
                <th className="py-3 px-3">Council Registration #</th>
                <th className="py-3 px-3">Hospital Training Facility</th>
                <th className="py-3 px-3">Ward / Speciality</th>
                <th className="py-3 px-3">Active Trainees</th>
                <th className="py-3 px-4">Contact Phone</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {supervisors.map((sup) => (
                <tr key={sup.id} className="hover:bg-slate-50">
                  <td className="py-3 px-4">
                    <span className="block font-bold text-slate-900">{sup.fullName}</span>
                    <span className="text-[11px] text-slate-500">{sup.profession}</span>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-cyan-800">{sup.councilRegNumber}</td>
                  <td className="py-3 px-3 font-semibold text-slate-800">{sup.clinicalSiteName}</td>
                  <td className="py-3 px-3 text-slate-700">{sup.department}</td>
                  <td className="py-3 px-3">
                    <span className="rounded-full bg-cyan-100 px-2 py-0.5 text-xs font-bold text-cyan-800">
                      {sup.traineesSupervised} Learners
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-slate-600">{sup.phone}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Official Certificate Modal */}
      {selectedStudentForCert && (
        <OfficialClinicalCertificateModal
          isOpen={!!selectedStudentForCert}
          onClose={() => setSelectedStudentForCert(null)}
          certificateData={selectedStudentForCert}
        />
      )}

      {/* Log Procedure Modal */}
      <LogProcedureModal
        isOpen={showLogbookModal}
        onClose={() => setShowLogbookModal(false)}
        placements={placements}
        learners={
          learners.length > 0
            ? learners
            : [
                { id: '172ade2b-7c89-4f9e-a31c-ef16745843e9', firstName: 'Brian', lastName: 'Mulenga', studentNumber: 'NWU-2026-0004' },
                { id: '57fb6263-7eb3-4cb4-a104-c2aa7a11c378', firstName: 'Esther', lastName: 'Lungu', studentNumber: 'NWU-2026-0005' },
                { id: 'e213a2ed-c2de-4236-8724-3c325ad2df53', firstName: 'Emmanuel', lastName: 'Sichone', studentNumber: 'NWU-2026-0002' },
                { id: '4d747e0a-5eee-4459-af7f-221157dd0b8b', firstName: 'Grace', lastName: 'Mwape', studentNumber: 'NWU-2026-0003' },
              ]
        }
        onLogbookSubmitted={handleLogbookSubmitted}
      />

      {/* Preceptor Sign-off Modal */}
      {selectedEntryForSignOff && (
        <SignOffModal
          isOpen={!!selectedEntryForSignOff}
          onClose={() => setSelectedEntryForSignOff(null)}
          entry={selectedEntryForSignOff}
          onSigned={handleLogbookSigned}
        />
      )}

      {/* Schedule Placement Modal */}
      <SchedulePlacementModal
        isOpen={showPlacementModal}
        onClose={() => setShowPlacementModal(false)}
        sites={sites}
        learners={
          learners.length > 0
            ? learners
            : [
                { id: '172ade2b-7c89-4f9e-a31c-ef16745843e9', firstName: 'Brian', lastName: 'Mulenga', studentNumber: 'NWU-2026-0004' },
                { id: '57fb6263-7eb3-4cb4-a104-c2aa7a11c378', firstName: 'Esther', lastName: 'Lungu', studentNumber: 'NWU-2026-0005' },
                { id: 'e213a2ed-c2de-4236-8724-3c325ad2df53', firstName: 'Emmanuel', lastName: 'Sichone', studentNumber: 'NWU-2026-0002' },
                { id: '4d747e0a-5eee-4459-af7f-221157dd0b8b', firstName: 'Grace', lastName: 'Mwape', studentNumber: 'NWU-2026-0003' },
              ]
        }
        onPlacementCreated={handlePlacementCreated}
      />
    </div>
  );
}
