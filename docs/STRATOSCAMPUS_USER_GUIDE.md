# StratosCampus OS â€” Complete User Guide (All Modules â€¢ v3.0.0)

**The Adaptive, White-Label Operating System for Modern Training Institutions**
*TVET & Vocational Institutes â€¢ Universities & Colleges â€¢ Corporate Academies â€¢ Health Sciences Colleges â€¢ Tech Bootcamps*

---

## Table of Contents
1. [Platform Overview & Architecture](#1-platform-overview--architecture)
2. [Public Institutional Portal (`/`)](#2-public-institutional-portal-)
3. [Online Candidate Admissions Portal (`/apply`)](#3-online-candidate-admissions-portal-apply)
4. [Authentication, Security & RBAC (`/login`)](#4-authentication-security--rbac-login)
5. [Executive Command Centre (`/portal/executive`)](#5-executive-command-centre-portalexecutive)
6. [White-Label Brand & Customization Studio (`/settings/branding`)](#6-white-label-brand--customization-studio-settingsbranding)
7. [Commercial Licensing & Subscriptions (`/settings/licensing`)](#7-commercial-licensing--subscriptions-settingslicensing)
8. [Module 1: Admissions & Intake (`/modules/admissions`)](#8-module-1-admissions--intake-modulesadmissions)
9. [Module 2: Programmes & Assessments (`/modules/academics`)](#9-module-2-programmes--assessments-modulesacademics)
10. [Module 3: Attendance & Engagement (`/modules/attendance`)](#10-module-3-attendance--engagement-modulesattendance)
11. [Module 4: Workshops, Practicals & Placements (`/modules/clinical-learning`)](#11-module-4-workshops-practicals--placements-modulesclinical-learning)
12. [Module 5: Finance & Payments (`/modules/finance`)](#12-module-5-finance--payments-modulesfinance)
13. [Module 6: Trainers, Staff, HR & Statutory Payroll (`/modules/hr`)](#13-module-6-trainers-staff-hr--statutory-payroll-moduleshr)
14. [Module 7: Campus & Centre Operations + Multi-Campus GIS (`/modules/operations`, `/gis`)](#14-module-7-campus--centre-operations--multi-campus-gis-modulesoperations-gis)
15. [Module 8: Equipment & Asset Register (`/modules/assets`)](#15-module-8-equipment--asset-register-modulesassets)
16. [Module 9: Communications & Campus Chat (`/modules/communications`)](#16-module-9-communications--campus-chat-modulescommunications)
17. [Module 10: Official Documents & QR Verification (`/modules/documents`)](#17-module-10-official-documents--qr-verification-modulesdocuments)
18. [Module 11: Training & Academic Calendar (`/modules/calendar`)](#18-module-11-training--academic-calendar-modulescalendar)
19. [Module 12: Learner & Sponsor Self-Service Portal (`/modules/parent-portal`)](#19-module-12-learner--sponsor-self-service-portal-modulesparent-portal)
20. [Module 13: Administration, User Lifecycle & Data Sovereignty (`/modules/administration`, `/settings`)](#20-module-13-administration-user-lifecycle--data-sovereignty-modulesadministration-settings)
21. [Module 14: Integrations & Compliance (`/modules/integration-status`)](#21-module-14-integrations--compliance-modulesintegration-status)
22. [Offline-First & Mobile PWA Guide](#22-offline-first--mobile-pwa-guide)

---

## 1. Platform Overview & Architecture

**StratosCampus** is an enterprise, multi-tenant, offline-first operating system engineered for any modern training institution. Every tenant operates inside a strictly isolated database scope with live white-label theming, adaptive terminology, modular feature toggles, and commercial license enforcement.

```mermaid
flowchart TD
  Pub["Public Institutional Portal (/) & Candidate Portal (/apply)"] --> Auth["Secure RBAC Sign-In (/login)"]
  Auth --> Exec["Executive Command Centre (/portal/executive)"]
  Exec --> Academic["Academic Core: Admissions â€¢ Programmes & Assessments â€¢ Attendance â€¢ Practicals"]
  Exec --> Ops["Finance & Operations: Double-Entry Finance â€¢ HR & Payroll â€¢ Campus Ops â€¢ Asset Register"]
  Exec --> Comms["Engagement & Records: Communications â€¢ Official QR Documents â€¢ Calendar â€¢ Learner/Sponsor Portal"]
  Exec --> Gov["Platform Control: Brand Studio â€¢ Commercial Licensing â€¢ Administration â€¢ Integrations"]
```

---

## 2. Public Institutional Portal (`/`)

Your public landing page is dynamically rendered from your **Brand & Customization Studio** and inline CMS cards â€” displaying your emblem, palette, tagline, accreditations, active intake schedule, and featured programmes.

![StratosCampus Public Institutional Portal â€” Hero & Featured Trade Programmes](./screenshots/01-public-portal-hero.png)

### Capabilities
- **Inline Editorial Mode:** Signed-in administrators (`Platform Super Admin`, `Institution Admin`, `IT Admin`, `Registrar`) see the top **Editorial Bar** and can click any hero, intake, vision/mission, or programme card to edit and publish live without touching code.
- **Dynamic Accreditation Badges & CTAs:** Automatically reflects your accrediting bodies and links directly to `/apply`, `/login`, and `/settings/branding`.

![StratosCampus Full Public Portal â€” Programmes, Pillars & Digital Campus Capabilities](./screenshots/02-public-portal-full.png)

---

## 3. Online Candidate Admissions Portal (`/apply`)

The self-service candidate portal guides prospective learners through a 4-step online application with automatic duplicate protection and an exact-match Application Tracker.

![StratosCampus Online Candidate Application Portal](./screenshots/03-candidate-apply-portal.png)

### Candidate Journey
1. **Personal, Contact & Next of Kin Details:** Passport photograph upload, personal particulars, National ID/Passport, phone, email, and emergency contact.
2. **Prior Academic Qualifications:** Subject/grade entry and certified document uploads.
3. **Programme, Intake & Sponsorship:** Programme selection, auto-calculated intake window, residence preference, and sponsorship scheme.
4. **Application Fee & Submission:** Mobile Money, Bank Transfer, or Campus Cashier payment submission with duplicate-application protection (`409 DUPLICATE_APPLICATION`).
5. **Exact-Match Application Tracker:** Candidates track status, print branded **Provisional Offer Letters**, submit offer acceptance & deposit references (queued for Finance verification), and print **Final Acceptance Letters** once enrolled.

---

## 4. Authentication, Security & RBAC (`/login`)

![StratosCampus Staff & Trainee Sign-In Portal](./screenshots/04-staff-learner-login.png)

- **Password Sign-In & Auto-Lockout:** 5 consecutive failed logins automatically lock the account and log a `SECURITY_ACCOUNT_AUTOLOCKED` audit event.
- **Quick PIN Unlock:** Fast workstation re-authentication after inactivity auto-lock.
- **2FA Step-Up Security:** Sensitive modules (`Admissions`, `Finance`, `Staff & HR`, `Asset Register`, `Administration`, `Licensing`) support Two-Factor Authentication step-up.
- **Universal AI Search (`Ctrl+K`):** Search learners, staff, programmes, invoices, or assets from any internal screen; collapse/expand sidebar with `Ctrl+B`.

---

## 5. Executive Command Centre (`/portal/executive`)

The executive overview aggregates live institutional KPIs across your active tenant:
- Active enrolment & admissions pipeline conversion
- Fee billing, collections, outstanding balances & collection rate
- Attendance compliance & practical placement progress
- Pending approvals, alerts, and quick links into every module

---

## 6. White-Label Brand & Customization Studio (`/settings/branding`)

Adapt StratosCampus to any training institution in minutes across 5 live-preview tabs:
1. **Institution Preset & Identity:** 1-click presets (**TVET & Vocational**, **University & College**, **Corporate Academy**, **Health & Clinical**, **Tech Bootcamp**) + Institution Name, Short Name, Legal Name, Code, Tagline, Motto, and Established Year.
2. **Logo & Visual Theme:** Upload `PNG/JPG/WebP/SVG` emblem (up to 250 KB) or HTTPS URL; choose from 6 curated palettes or custom hex colors (`Primary`, `Secondary`, `Accent`, `Header Dark`) applied live via CSS variables.
3. **Custom Terminology:** Rename *Learner*, *Instructor*, *Programme*, *Cohort*, *Campus*, *Practical Module*, *Self-Service Portal*, *Command Centre*, and *Official Signatory*.
4. **Modules & Academic Rules:** Enable/disable individual modules per institution without data loss; choose Term Model (`Modular Competency`, `Trimester`, `Semester`, `Continuous Cohort`), Grading Scale (`CBET`, `Percentage`, `4.0 GPA`, `Pass/Merit/Distinction`), and White-Label footer visibility.
5. **Contact, Currency & Accreditations:** Configure emails, phone, WhatsApp, address, currency/symbol, and accrediting regulators.

---

## 7. Commercial Licensing & Subscriptions (`/settings/licensing`)

| Tier | Active Learners | Campuses | Full White-Label | Highlights |
|---|---|---|---|---|
| **Starter Institute** | 150 | 1 | Standard | Core Admissions, Academics, Attendance, Fee Ledger, Custom Logo/Colors |
| **Growth Training Centre** | 600 | 3 | Standard | + Practicals/Workshops, HR & Payroll, Mobile Money, Custom Terminology |
| **Professional College** | 2,500 | 8 | **Unlocked** | + Removable Powered-By Badge, Asset Register, QR Certificates, Bank Recon |
| **Enterprise Group** | **Unlimited** | **Unlimited** | **Unlocked** | + Enforced MFA/SSO, Multi-Country Governance, Data Sovereignty Backups |

- **Offline-Verifiable Signed Keys (`STRATOS-*`):** Paste a signed commercial key to cryptographically verify its HMAC-SHA256 signature and activate entitlements with audit logging.
- **Vendor Key Generator (Platform Super Admin):** Issue signed license keys for client institutions bound to an `orgCode` or wildcard `*`.

---

## 8. Module 1: Admissions & Intake (`/modules/admissions`)

```mermaid
flowchart LR
  S["SUBMITTED"] --> D["DOCUMENT_CHECK"] --> E["ELIGIBILITY_REVIEW"] --> C["COMMITTEE_REVIEW"] --> O["OFFERED"] --> A["ACCEPTED (Finance Check)"] --> EN["ENROLLED"]
```

- **Staff-Assisted Registration:** Register walk-in candidates directly with proxy attestation.
- **Audited Document Verification:** Verify or flag uploaded certificates/IDs with persistent metadata and `ADMISSION_DOC_VERIFIED` audit logs.
- **Provisional & Final Letters:** One-click printable branded Offer Letters and Enrolment Letters carrying your institution's live emblem and signatory.
- **Non-Destructive Archival:** Archiving sets `status: 'WITHDRAWN'` while preserving full history; `ENROLLED` records are locked (`409`).

---

## 9. Module 2: Programmes & Assessments (`/modules/academics`)

- **Curriculum & Syllabus Management:** Upsert programme modules with credit units, theory hours, and practical hours.
- **Score Entry with Strict Bounds:** Authorised instructors record Continuous Assessment (`0â€“40`) and Final Exam (`0â€“60`) marks with automatic grade computation.
- **Examination Board Separation of Powers & Result Locking:** Instructors submit (`SUBMITTED`); only the Examination Board / Registrar can `MODERATED`, `APPROVED`, or `PUBLISHED`. Approved/Published results are immutable against direct score edits (`409 RESULT_LOCKED_PUBLISHED`).
- **Practical / OSCE Station Assessments:** Record station scores, pass/fail competency decisions, and assessor feedback.
- **Official Statements of Results:** Print dynamically branded academic transcripts.

---

## 10. Module 3: Attendance & Engagement (`/modules/attendance`)

- **Daily Session Registers:** Record `PRESENT`, `ABSENT`, `LATE`, and `EXCUSED` attendance per class/cohort; future dates are automatically blocked.
- **Attendance Compliance Ledger:** Track learners against the institutional 85% minimum attendance examination clearance threshold.
- **Residence Roll-Calls & Security Gate Passes (Exeats):** Log morning/evening hostel headcounts, flag unaccounted discrepancies, and issue auditable gate passes with return-time tracking.

---

## 11. Module 4: Workshops, Practicals & Placements (`/modules/clinical-learning`)

*Automatically adapts its title and labels via Brand Studio (e.g., **Workshop & Practicals** for TVET, **Clinical Learning** for Health Sciences, **Applied Projects** for Corporate Academies).*

- **Partner Sites & Supervisors:** Manage accredited industry workshops, labs, employers, or hospitals with MoU validity dates and capacity caps.
- **Placements & Hour Tracking:** Assign learners to partner sites and track logged vs. target practical hours.
- **De-Identified Competency Logbooks:** Built-in privacy engine blocks personally identifiable patient/client data (`422` rejection).
- **Supervisor Sign-Off Separation of Powers:** Only authorised supervisors/trainers can validate logbooks or certify competencies â€” learners cannot self-sign.
- **Official Completion Certificates:** Printable practical completion certificates derived strictly from verified hours.

---

## 12. Module 5: Finance & Payments (`/modules/finance`)

- **Double-Entry Fee Ledger:** Enforces `Sum(Debits) === Sum(Credits)` across learner invoices, payments, credit notes, and General Journal vouchers.
- **Batch Cohort Invoicing:** Bill entire intakes/cohorts in one click with idempotency keys preventing duplicate invoices.
- **Mobile Money & Bank Reconciliation:** Orchestrate MTN MoMo, Airtel Money, and Zamtel Kwacha collections, import bank CSV statements, auto-match references, and resolve unmatched items via the Suspense Queue.
- **Expenditure Vouchers & Reversal Approvals:** Record vendor payment vouchers and route payment reversals through dual-control approval.
- **Official Branded Invoices & Receipts:** Dynamically white-labeled invoices and sequential payment receipts.

---

## 13. Module 6: Trainers, Staff, HR & Statutory Payroll (`/modules/hr`)

- **Staff & Trainer Directory:** Maintain employee profiles, departments, campuses, contracts, and professional licensure/registration expiry alerts.
- **Salary Scales & Grade Bands:** Configure institutional basic pay, housing, transport, and role-specific allowances.
- **Controlled Payroll Preparation & Statutory Deductions:** Compute PAYE progressive bands, social security (NAPSA), health insurance (NHIMA), and workers' compensation levies with maker-checker payroll approval.
- **Official Payslips:** Generate and print individual staff payslips with full earnings/deduction breakdowns.

---

## 14. Module 7: Campus & Centre Operations + Multi-Campus GIS (`/modules/operations`, `/gis`)

- **Accommodation & Hostels:** Manage residence buildings, rooms, bed capacities, and learner bed allocations.
- **Campus Transport & Digital Bus Passes:** Define transport routes, subscriptions, and QR-verifiable digital bus passes.
- **Library Catalogue:** Manage books, ISBNs, copies, and lending records.
- **Gate Turnstile & Service Entitlements:** Verify active learner service entitlements (bus pass, library, dining, residence) via QR/barcode tokens.
- **Multi-Campus GIS Mapping (`/gis`):** Visualize campus coordinates, catchment zones, and transport routes on interactive maps.

---

## 15. Module 8: Equipment & Asset Register (`/modules/assets`)

- **Capital Asset Inventory:** Register workshop machinery, laboratory equipment, ICT hardware, power/solar generators, and fleet vehicles with unique asset tags, serial numbers, purchase values, and custodians.
- **Depreciation & Valuation Tracking:** Track purchase cost, depreciation rate, current book value, condition (`EXCELLENT` to `CONDEMNED`), and operational status.
- **Preventative Maintenance Logs:** Record service dates, technician notes, maintenance costs, and next scheduled service reminders.

---

## 16. Module 9: Communications & Campus Chat (`/modules/communications`)

- **Official Circulars & Targeted Notices:** Publish audited notices targeted to specific roles, cohorts, campuses, or all learners.
- **Real-Time Campus Chat:** Built-in institutional messaging workspace for coordinated staff, trainer, and cohort communication.

---

## 17. Module 10: Official Documents & QR Verification (`/modules/documents`)

- **Controlled Document Registry:** Draft, submit, approve, issue, or revoke official institutional letters (`OFFER_LETTER`, `ACCEPTANCE_LETTER`, `INTRODUCTION_LETTER`, `TRANSFER_CLEARANCE`, `FEE_CLEARANCE`, `ACADEMIC_TRANSCRIPT`, `BONAFIDE_STUDENT`, `PRACTICAL_COMPLETION`).
- **Cryptographic QR Verification:** Every issued document receives a unique reference number, verification hash, and scannable QR code verifiable via `/api/documents/verify`.

---

## 18. Module 11: Training & Academic Calendar (`/modules/calendar`)

- **Institutional Event Management:** Schedule intake windows, orientation days, term start/end dates, practical blocks, examination sittings, and graduation ceremonies.
- **Cohort & Category Filtering:** Filter events by category (`ACADEMIC`, `EXAMINATIONS`, `PRACTICALS`, `HOLIDAY`, `GOVERNANCE`) and target cohorts.

---

## 19. Module 12: Learner & Sponsor Self-Service Portal (`/modules/parent-portal`)

- **360Â° Learner Overview:** Displays fee balance vs. payments, attendance percentage, practical logbook progress, and official examination clearance status (`GRANTED`, `WITHHELD_FEES`, `WITHHELD_ATTENDANCE`).
- **Employer & Guardian Visibility:** Authorised sponsors and guardians can monitor sponsored learners' statements, clearance status, and published results.

---

## 20. Module 13: Administration, User Lifecycle & Data Sovereignty (`/modules/administration`, `/settings`)

- **Enterprise User Lifecycle Management:** Provision staff/learner accounts, assign granular role presets, enforce MFA/2FA, view per-user audit history, trigger secure OTP password resets, or suspend/reactivate accounts.
- **System Settings & SMTP Gateway (`/settings`):** Configure email notifications, password rotation policies, and infrastructure parameters.
- **Data Sovereignty Backup & Restore:** Export SHA-256 verified full-institution JSON backup archives with zero vendor lock-in and non-destructive restoration verification.

---

## 21. Module 14: Integrations & Compliance (`/modules/integration-status`)

- **Live Gateway Health & Latency Monitor:** Track operational status and latency for payment aggregators, statutory tax/social-security return gateways, and regulatory indexing interfaces.
- **Custom Integration Nodes:** Register and audit external webhook and API endpoints per tenant.

---

## 22. Offline-First & Mobile PWA Guide

- **Installable App:** Open StratosCampus in Chrome, Edge, or Safari and click **Install App** (or **Add to Home Screen**) for native-like standalone operation on desktops, tablets, and mobile phones.
- **Resilient Field Operations:** Cached brand assets, `/offline.html` fallback, and IndexedDB sync queues protect attendance registers and field entries during intermittent connectivity.

---

*StratosCampus OS v3.0.0 â€” Every workflow is multi-tenant isolated, role-gated, non-destructive, and audit-logged.*

