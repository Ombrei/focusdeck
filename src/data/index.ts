import type { StudyCard, TrackId, TrackMeta } from '../types/study';
import { DSA_CARDS, DSA_DOMAINS } from './dsaCards';
import {
  GITHUB_EXAM_DOMAINS,
  GITHUB_FOUNDATIONS_CARDS,
} from './githubFoundationsCards';
import { CYBERSEC_CARDS, CYBERSEC_DOMAINS } from './cybersecCards';
import { RESUME_DEFENSE_CARDS, RESUME_DOMAINS } from './resumeDefenseCards';
import { FULLSTACK_DOMAINS, FULLSTACK_SWE_CARDS } from './fullstackSweCards';
import { INTERVIEW_BIZ_CARDS } from './interviewBizCards';

export { DSA_CARDS, DSA_DOMAINS } from './dsaCards';
export {
  GITHUB_EXAM_DOMAINS,
  GITHUB_FOUNDATIONS_CARDS,
} from './githubFoundationsCards';
export { CYBERSEC_CARDS, CYBERSEC_DOMAINS } from './cybersecCards';
export { RESUME_DEFENSE_CARDS, RESUME_DOMAINS } from './resumeDefenseCards';
export { FULLSTACK_DOMAINS, FULLSTACK_SWE_CARDS } from './fullstackSweCards';
export { INTERVIEW_BIZ_CARDS } from './interviewBizCards';
export {
  IT_SEC_RESUME_URL,
  PAID_INTERNSHIP_TARGETS,
  SWE_RESUME_URL,
  getTargetCards,
} from './paidTargets';

export const BUILT_IN_CARDS: StudyCard[] = [
  ...RESUME_DEFENSE_CARDS,
  ...FULLSTACK_SWE_CARDS,
  ...INTERVIEW_BIZ_CARDS,
  ...DSA_CARDS,
  ...GITHUB_FOUNDATIONS_CARDS,
  ...CYBERSEC_CARDS,
];

export const TRACK_META: Record<TrackId, TrackMeta> = {
  resume: {
    id: 'resume',
    label: 'Resume & Projects Defense',
    shortLabel: 'Resume',
    description:
      'Grounded, FocusDeck, Lalim/BFAR, Water IoT, SAP certs & Revitalize Funding.',
    accentHex: '#D98245',
  },
  fullstack: {
    id: 'fullstack',
    label: 'Full-Stack & SWE',
    shortLabel: 'Full-Stack',
    description:
      'OOP, SQL/PostgreSQL RLS, REST APIs, Docker, Testing, React & GenAI/RAG.',
    accentHex: '#6BA8A9',
  },
  interview: {
    id: 'interview',
    label: 'Behavioral & Biz/ERP',
    shortLabel: 'Interview',
    description:
      'STAR stories, Stolt-Nielsen Biz Apps, Excel/BI, Odoo ERP & IT Ops drills.',
    accentHex: '#9C8EC4',
  },
  dsa: {
    id: 'dsa',
    label: 'Data Structures & Algorithms',
    shortLabel: 'DSA',
    description:
      'Patterns, Big-O intuition, iOS Parsons drills & desktop live code tests.',
    accentHex: '#7C9CBF',
  },
  github: {
    id: 'github',
    label: 'GitHub Foundations Cert',
    shortLabel: 'GitHub',
    description:
      'All 7 official exam domains: Git, PRs, Actions, Projects, Security & OSS.',
    accentHex: '#7FA88D',
  },
  cybersec: {
    id: 'cybersec',
    label: 'Cybersecurity Fundamentals',
    shortLabel: 'Cybersec',
    description:
      'OWASP Top 10, Networking, Linux Security, Cryptography & Incident Response.',
    accentHex: '#C9A66B',
  },
  custom: {
    id: 'custom',
    label: 'Custom & Imported Decks',
    shortLabel: 'Custom',
    description: 'Your personal notes, missed questions, and imported decks.',
    accentHex: '#B88B94',
  },
};

export function getTrackColorVar(track: TrackId): string {
  switch (track) {
    case 'resume':
      return 'var(--cta)';
    case 'fullstack':
      return 'var(--accent-teal)';
    case 'interview':
      return 'var(--accent-lavender)';
    case 'dsa':
      return 'var(--accent-blue)';
    case 'github':
      return 'var(--accent-sage)';
    case 'cybersec':
      return 'var(--accent-ochre)';
    case 'custom':
      return 'var(--accent-clay)';
  }
}

export const EXAM_DOMAIN_MAP = {
  resume: RESUME_DOMAINS,
  fullstack: FULLSTACK_DOMAINS,
  dsa: DSA_DOMAINS,
  cybersec: CYBERSEC_DOMAINS,
  github: GITHUB_EXAM_DOMAINS,
} as const;
