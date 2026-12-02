import type { StudyCard, TrackId, TrackMeta } from '../types/study';
import { DSA_CARDS, DSA_DOMAINS } from './dsaCards';
import {
  GITHUB_EXAM_DOMAINS,
  GITHUB_FOUNDATIONS_CARDS,
} from './githubFoundationsCards';
import { CYBERSEC_CARDS, CYBERSEC_DOMAINS } from './cybersecCards';

export { DSA_CARDS, DSA_DOMAINS } from './dsaCards';
export {
  GITHUB_EXAM_DOMAINS,
  GITHUB_FOUNDATIONS_CARDS,
} from './githubFoundationsCards';
export { CYBERSEC_CARDS, CYBERSEC_DOMAINS } from './cybersecCards';

export const BUILT_IN_CARDS: StudyCard[] = [
  ...DSA_CARDS,
  ...GITHUB_FOUNDATIONS_CARDS,
  ...CYBERSEC_CARDS,
];

export const TRACK_META: Record<TrackId, TrackMeta> = {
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
  github: GITHUB_EXAM_DOMAINS,
  cybersec: CYBERSEC_DOMAINS,
  dsa: DSA_DOMAINS,
} as const;
