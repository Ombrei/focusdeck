import type { PaidInternshipTarget, StudyCard } from '../types/study';

export const SWE_RESUME_URL =
  'https://docs.google.com/document/d/16ZqVebSzbcvXNNjH2iwi2A2VL_4pd9OEThNf9oNL2hw/edit';

export const IT_SEC_RESUME_URL =
  'https://docs.google.com/document/d/1XT6G-tzsHVXFaG-HOtpoHF808stbzuxPVVfSkls-j7Q/edit';

export const PAID_INTERNSHIP_TARGETS: PaidInternshipTarget[] = [
  {
    id: 'stolt-nielsen',
    company: 'Stolt-Nielsen',
    role: 'Business Application Intern',
    tier: 'confirmed_paid',
    payLabel: 'CONFIRMED ₱566.25/day (~₱11k–₱12.5k/mo)',
    payConfidence: 'confirmed',
    setup: 'Hybrid',
    recommendedResume: 'it_sec',
    resumeDocUrl: IT_SEC_RESUME_URL,
    keyValue:
      'Confirmed paid allowance; Business Technology & Innovation, logistics apps & stakeholder ops.',
    focusTracks: ['interview', 'resume', 'fullstack'],
    priorityCardIds: [
      'int-stolt-biz-apps',
      'res-sap-certs-pitch',
      'int-star-revitalize-script',
      'int-star-bfar-stakeholder',
      'int-excel-xlookup-mcq',
      'fs-sql-joins-mcq',
      'fs-sql-where-having-mcq',
      'res-grounded-walkthrough',
      'int-tell-me-about-yourself',
      'int-ticketing-escalation-drill',
    ],
  },
  {
    id: 'ibm-consulting',
    company: 'IBM Consulting',
    role: 'Full-Stack / Cloud Intern',
    tier: 'tier1_paid',
    payLabel: 'Typically Paid (Tier 1)',
    payConfidence: 'typically_paid',
    setup: 'Typically Hybrid',
    recommendedResume: 'swe',
    resumeDocUrl: SWE_RESUME_URL,
    keyValue:
      'Explicit pipeline to the IBM Associate Program; aligns directly with your SAP Integration & GenAI certs.',
    focusTracks: ['fullstack', 'resume', 'dsa', 'interview'],
    priorityCardIds: [
      'int-tell-me-about-yourself',
      'res-grounded-walkthrough',
      'res-sap-certs-pitch',
      'res-sap-integration-mcq',
      'fs-docker-containers-mcq',
      'fs-rest-status-codes-mcq',
      'fs-auth-guard-code',
      'fs-genai-rag-mcq',
      'fs-sql-joins-mcq',
      'dsa-two-sum',
    ],
  },
  {
    id: 'citco',
    company: 'Citco',
    role: 'IT Intern (Software Dev)',
    tier: 'tier1_paid',
    payLabel: 'Typically Paid (Tier 1)',
    payConfidence: 'typically_paid',
    setup: 'PH (Verify setup)',
    recommendedResume: 'swe',
    resumeDocUrl: SWE_RESUME_URL,
    keyValue:
      'Explicit path to full-time absorption after graduation; core OOP, SQL & Git fundamentals.',
    focusTracks: ['fullstack', 'dsa', 'github', 'resume'],
    priorityCardIds: [
      'fs-oop-pillars',
      'fs-design-patterns-mcq',
      'fs-strategy-pattern-code',
      'fs-sql-joins-mcq',
      'fs-sql-groupby-code',
      'fs-sql-normalization-mcq',
      'fs-agile-waterfall-mcq',
      'gh-branching-flow',
      'res-lalim-defense',
      'dsa-valid-parentheses',
    ],
  },
  {
    id: 'amdocs',
    company: 'Amdocs',
    role: 'Software Engineering Intern',
    tier: 'tier1_paid',
    payLabel: 'Typically Paid (Tier 1)',
    payConfidence: 'typically_paid',
    setup: 'Hybrid (3x/wk Ortigas/BGC) · Dayshift · 4–6 mos',
    recommendedResume: 'swe',
    resumeDocUrl: SWE_RESUME_URL,
    keyValue:
      'Production coding, debugging, peer code reviews, and structured SDLC/release processes.',
    focusTracks: ['fullstack', 'resume', 'github', 'dsa'],
    priorityCardIds: [
      'res-focusdeck-walkthrough',
      'res-grounded-walkthrough',
      'fs-testing-pyramid-mcq',
      'fs-solid-srp-mcq',
      'fs-agile-waterfall-mcq',
      'gh-pull-requests',
      'gh-pr-reviews',
      'gh-actions-basics',
      'dsa-binary-search',
      'int-star-debugging-gap',
    ],
  },
  {
    id: 'amadeus-navitaire',
    company: 'Amadeus (Navitaire)',
    role: 'Software Developer Intern',
    tier: 'tier1_paid',
    payLabel: 'Typically Paid (Tier 1)',
    payConfidence: 'typically_paid',
    setup: '500 hrs',
    recommendedResume: 'swe',
    resumeDocUrl: SWE_RESUME_URL,
    keyValue:
      'Airline backend systems, automated testing, backlog analysis, and peer code reviews.',
    focusTracks: ['fullstack', 'dsa', 'resume', 'github'],
    priorityCardIds: [
      'fs-oop-pillars',
      'fs-testing-pyramid-mcq',
      'fs-rest-status-codes-mcq',
      'fs-sql-where-having-mcq',
      'res-lalim-defense',
      'res-lalim-dda-code',
      'gh-pr-reviews',
      'dsa-two-sum',
      'dsa-merge-sorted',
      'int-tell-me-about-yourself',
    ],
  },
  {
    id: 'amadeus-soc',
    company: 'Amadeus',
    role: 'Cybersecurity Intern (SOC/CSIRT)',
    tier: 'tier1_paid',
    payLabel: 'Typically Paid (Tier 1)',
    payConfidence: 'typically_paid',
    setup: '500 hrs',
    recommendedResume: 'it_sec',
    resumeDocUrl: IT_SEC_RESUME_URL,
    keyValue:
      'SIEM monitoring, network/endpoint sensors, incident response playbooks, and threat containment.',
    focusTracks: ['cybersec', 'resume', 'interview'],
    priorityCardIds: [
      'sec-incident-response-picerl',
      'sec-firewall-waf-ids',
      'sec-tcp-vs-udp',
      'sec-dns-attacks',
      'sec-broken-access-control',
      'sec-sql-injection',
      'sec-xss-defenses',
      'res-grounded-rls-mcq',
      'res-grounded-desktop-mcq',
      'int-ticketing-escalation-drill',
    ],
  },
  {
    id: 'cgi',
    company: 'CGI',
    role: 'AI/ML & Full-Stack Developer Intern',
    tier: 'tier1_paid',
    payLabel: 'Typically Paid (Tier 1)',
    payConfidence: 'typically_paid',
    setup: 'Hybrid (3x/wk McKinley, Taguig) · Mid-shift',
    recommendedResume: 'swe',
    resumeDocUrl: SWE_RESUME_URL,
    keyValue:
      'React, Python, Java/.NET, Redis, MySQL/MongoDB, Nginx, AI/ML & unit testing.',
    flag: 'Verify mid-shift compatibility & prep 2-min GenAI/DDA walkthrough for the AI/ML requirement.',
    focusTracks: ['fullstack', 'resume', 'interview', 'dsa'],
    priorityCardIds: [
      'fs-nginx-redis-mcq',
      'fs-genai-rag-mcq',
      'fs-react-hooks-mcq',
      'res-sap-certs-pitch',
      'res-lalim-defense',
      'res-lalim-dda-code',
      'int-star-debugging-gap',
      'fs-auth-guard-code',
      'fs-testing-pyramid-mcq',
      'dsa-valid-anagram',
    ],
  },
  {
    id: 'acommerce',
    company: 'aCommerce',
    role: 'The Next Gen 2027 (Tech Tracks)',
    tier: 'tier2_paid',
    payLabel: 'Typically Paid (Tier 2)',
    payConfidence: 'typically_paid',
    setup: 'Not stated (Verify PH vs. Thailand)',
    recommendedResume: 'swe',
    resumeDocUrl: SWE_RESUME_URL,
    keyValue:
      'Software Dev, AI Dev (EMI), Document AI/RPA, BI (Power BI), and IT Admin (VLANs, MDM).',
    flag: 'Confirm Philippines vs. Thailand location eligibility before investing deep prep.',
    focusTracks: ['fullstack', 'interview', 'resume'],
    priorityCardIds: [
      'int-powerbi-dax-mcq',
      'int-it-iam-vlan-mdm-mcq',
      'fs-genai-rag-mcq',
      'fs-react-hooks-mcq',
      'res-grounded-walkthrough',
      'res-sap-certs-pitch',
    ],
  },
  {
    id: 'regal-rexnord',
    company: 'Regal Rexnord',
    role: 'General Intern',
    tier: 'tier2_paid',
    payLabel: 'Typically Paid (Tier 2)',
    payConfidence: 'typically_paid',
    setup: 'Hybrid (min. 4 days/mo RTO) · Equipment provided',
    recommendedResume: 'it_sec',
    resumeDocUrl: IT_SEC_RESUME_URL,
    keyValue:
      'Very flexible RTO with company equipment provided; data/reporting & process improvement.',
    focusTracks: ['interview', 'resume', 'fullstack'],
    priorityCardIds: [
      'int-star-revitalize-script',
      'int-excel-xlookup-mcq',
      'int-powerbi-dax-mcq',
      'int-star-bfar-stakeholder',
      'int-tell-me-about-yourself',
      'fs-sql-groupby-code',
    ],
  },
  {
    id: 'unilab',
    company: 'Unilab',
    role: 'IT Intern',
    tier: 'tier2_paid',
    payLabel: 'Typically Paid (Tier 2)',
    payConfidence: 'typically_paid',
    setup: 'Not stated',
    recommendedResume: 'it_sec',
    resumeDocUrl: IT_SEC_RESUME_URL,
    keyValue:
      'Corporate IT projects, system maintenance, structured troubleshooting, and documentation.',
    focusTracks: ['interview', 'resume', 'cybersec'],
    priorityCardIds: [
      'int-it-troubleshooting-mcq',
      'int-it-iam-vlan-mdm-mcq',
      'int-ticketing-escalation-drill',
      'res-water-iot-mcq',
      'res-grounded-desktop-mcq',
      'int-star-bfar-stakeholder',
    ],
  },
  {
    id: 'casa-bella',
    company: 'Casa Bella Home & Living',
    role: 'IT Intern (Odoo ERP)',
    tier: 'tier2_paid',
    payLabel: 'Verify Pay (Tier 2)',
    payConfidence: 'verify_pay',
    setup: 'Not stated',
    recommendedResume: 'swe',
    resumeDocUrl: SWE_RESUME_URL,
    keyValue:
      'Odoo ERP customization (Python/PostgreSQL), 3rd-party APIs, data migration, Git & Tier 1 support.',
    flag: 'Verify internship allowance early since pay is unconfirmed in JD.',
    focusTracks: ['interview', 'fullstack', 'resume'],
    priorityCardIds: [
      'int-odoo-architecture-mcq',
      'int-erp-migration-mcq',
      'res-sap-integration-mcq',
      'fs-sql-joins-mcq',
      'fs-sql-normalization-mcq',
      'int-ticketing-escalation-drill',
    ],
  },
];

/**
 * Resolves a company's curated prep cards (explicit priorityCardIds followed by matching focusTracks).
 */
export function getTargetCards(
  target: PaidInternshipTarget,
  allCards: StudyCard[],
): StudyCard[] {
  const byId = new Map(allCards.map((c) => [c.id, c]));
  const picked: StudyCard[] = [];
  const seen = new Set<string>();

  for (const id of target.priorityCardIds) {
    const card = byId.get(id);
    if (card && !seen.has(card.id)) {
      picked.push(card);
      seen.add(card.id);
    }
  }

  for (const card of allCards) {
    if (picked.length >= 16) break;
    if (target.focusTracks.includes(card.track) && !seen.has(card.id)) {
      picked.push(card);
      seen.add(card.id);
    }
  }

  return picked;
}
