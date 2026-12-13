// src/lib/contentCards.ts — StratosCampus Universal Dynamic Content Cards & CMS Registry
// Commercial TVET & Training Institution default content cards — 100% customizable per tenant

export interface ContentCardItem {
  pageKey: string;
  sectionKey: string;
  cardKey: string;
  title: string;
  subtitle?: string;
  badge?: string;
  body: string;
  iconName?: string;
  ctaLabel?: string;
  ctaUrl?: string;
  metadata?: {
    items?: string[];
    specs?: { label: string; value: string }[];
    requirements?: string;
    duration?: string;
    professionalBody?: string;
    focusAreas?: string;
    statNumber?: string;
    statLabel?: string;
    accentColor?: string;
  };
  displayOrder?: number;
  isPublished?: boolean;
}

export const DEFAULT_CONTENT_CARDS: ContentCardItem[] = [
  // =========================================================================
  // 1. HERO SECTION
  // =========================================================================
  {
    pageKey: 'landing',
    sectionKey: 'hero',
    cardKey: 'hero_main',
    title: 'Equipping Modern Workforce Talent with Industry-Ready Skills',
    subtitle: 'Accredited Competency-Based Training • Industry-Aligned Practicals & Certifications',
    badge: 'New Intake Open',
    body: 'Delivering hands-on technical, vocational, and professional training designed with industry partners. Our modular programmes combine workshop mastery, digital assessments, and employer-backed industrial attachments.',
    ctaLabel: 'Start Online Application',
    ctaUrl: '/apply',
    metadata: {
      specs: [
        { label: 'Competency Curricula', value: '100%' },
        { label: 'Hands-On Workshop Ratio', value: '70% Practical' },
        { label: 'Employer Attachments', value: 'Verified' },
      ],
      items: [
        'Flexible Quarterly & Semester Intakes',
        'Verified Industrial Attachments',
        'QR-Verifiable Digital Certificates',
      ],
    },
    displayOrder: 1,
    isPublished: true,
  },
  {
    pageKey: 'landing',
    sectionKey: 'hero',
    cardKey: 'hero_intake',
    title: 'Active Intake & Enrolment Windows',
    subtitle: 'Current Training Calendar',
    badge: 'Enrolling Now',
    body: 'Applications are open for full-time diplomas, modular trade certificates, and evening/weekend upskilling cohorts.',
    metadata: {
      items: [
        'Main Intake: Full-time Technical Diplomas & Competency-Based Trade Certificates.',
        'Mid-Year & Modular Intakes: Short Skills Courses, Industry Safety & Upskilling Tracks.',
        'Corporate & Employer-Sponsored Cohorts: Custom workplace training with sponsor invoicing.',
      ],
    },
    displayOrder: 2,
    isPublished: true,
  },

  // =========================================================================
  // 2. VISION, MISSION & VALUES
  // =========================================================================
  {
    pageKey: 'landing',
    sectionKey: 'vision_mission',
    cardKey: 'vision',
    title: 'Our Institutional Vision',
    subtitle: 'Future-Ready Skills Leadership',
    badge: 'Vision',
    body: 'To be a leading centre of excellence in practical, technology-enabled training that empowers graduates to thrive in modern industry and entrepreneurship.',
    iconName: 'Compass',
    displayOrder: 1,
    isPublished: true,
  },
  {
    pageKey: 'landing',
    sectionKey: 'vision_mission',
    cardKey: 'mission',
    title: 'Our Mission',
    subtitle: 'Learner-Centred & Practice-Driven',
    badge: 'Mission',
    body: 'To deliver accessible, competency-based training and applied innovation aligned with employer demand, national standards, and global industry benchmarks.',
    iconName: 'Award',
    displayOrder: 2,
    isPublished: true,
  },
  {
    pageKey: 'landing',
    sectionKey: 'vision_mission',
    cardKey: 'values',
    title: 'Core Institutional Values',
    subtitle: 'Standards That Guide Us',
    badge: 'Core Pillars',
    body: 'Grounded in practical mastery, safety, ethical professionalism, and measurable graduate outcomes:',
    iconName: 'ShieldCheck',
    metadata: {
      items: ['Practical Mastery', 'Safety & Integrity', 'Industry Relevance', 'Lifelong Innovation'],
    },
    displayOrder: 3,
    isPublished: true,
  },

  // =========================================================================
  // 3. FLAGSHIP PROGRAMMES (100% EDITABLE PER INSTITUTION)
  // =========================================================================
  {
    pageKey: 'landing',
    sectionKey: 'programmes',
    cardKey: 'prog_1',
    title: 'Diploma in Electrical & Industrial Automation',
    subtitle: '2–3 Years • Full-Time / Block Release',
    badge: 'Accredited Trade',
    body: 'Hands-on training in industrial electrical installations, PLC automation, renewable solar micro-grids, and workplace electrical safety compliance.',
    ctaLabel: 'Apply for Electrical & Automation',
    ctaUrl: '/apply',
    metadata: {
      duration: '2–3 Years',
      professionalBody: 'TVET Accredited',
      requirements: 'Secondary certificate with Mathematics & Science or Craft Certificate progression',
      items: [
        'Industrial Wiring & Motor Control Labs',
        'PLC & Renewable Energy Practicals',
        'Supervised Industry Attachment',
      ],
    },
    displayOrder: 1,
    isPublished: true,
  },
  {
    pageKey: 'landing',
    sectionKey: 'programmes',
    cardKey: 'prog_2',
    title: 'Diploma in Mechanical & Heavy Equipment Maintenance',
    subtitle: '2–3 Years • Workshop Intensive',
    badge: 'High Demand',
    body: 'Comprehensive competency training in diesel diagnostics, hydraulic systems, fabrication, welding, and preventative industrial plant maintenance.',
    ctaLabel: 'Apply for Mechanical Maintenance',
    ctaUrl: '/apply',
    metadata: {
      duration: '2–3 Years',
      professionalBody: 'Industry Certified',
      requirements: 'Secondary certificate or recognized Trade Test Level II/III entry',
      items: [
        'Diagnostics & Hydraulics Workshop',
        'Welding & Precision Fabrication',
        'Employer-Verified Competency Logbook',
      ],
    },
    displayOrder: 2,
    isPublished: true,
  },
  {
    pageKey: 'landing',
    sectionKey: 'programmes',
    cardKey: 'prog_3',
    title: 'Diploma in Information Technology & Digital Systems',
    subtitle: '2 Years • Hybrid / Campus',
    badge: 'Future Skills',
    body: 'Practical training in enterprise networking, cloud administration, software development, cybersecurity fundamentals, and data operations.',
    ctaLabel: 'Apply for IT & Digital Systems',
    ctaUrl: '/apply',
    metadata: {
      duration: '2 Years',
      professionalBody: 'Competency Aligned',
      requirements: 'Secondary certificate with English & Mathematics or equivalent prior learning',
      items: [
        'Networking & Cloud Infrastructure Labs',
        'Applied Web & Mobile Development',
        'Capstone Industry Project',
      ],
    },
    displayOrder: 3,
    isPublished: true,
  },
];
