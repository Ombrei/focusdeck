import { describe, expect, it } from 'vitest';
import {
  BUILT_IN_CARDS,
  CYBERSEC_CARDS,
  CYBERSEC_DOMAINS,
  DSA_CARDS,
  GITHUB_EXAM_DOMAINS,
  GITHUB_FOUNDATIONS_CARDS,
} from '../../data';
import { deepEqual } from '../codeRunner';
import { parseMarkdownDeck } from '../storage';

describe('Curriculum & Code Challenges Integrity', () => {
  it('has unique IDs and valid microNotes + recall structures across all 64 cards', () => {
    expect(DSA_CARDS.length).toBeGreaterThanOrEqual(16);
    expect(GITHUB_FOUNDATIONS_CARDS.length).toBeGreaterThanOrEqual(20);
    expect(CYBERSEC_CARDS.length).toBeGreaterThanOrEqual(20);

    const ids = new Set<string>();
    for (const card of BUILT_IN_CARDS) {
      expect(ids.has(card.id)).toBe(false);
      ids.add(card.id);

      expect(card.microNote.tldr.trim().length).toBeGreaterThan(10);
      expect(card.microNote.mentalModel.trim().length).toBeGreaterThan(10);
      expect(card.microNote.keyPoints.length).toBeGreaterThanOrEqual(1);

      if (card.recall.kind === 'mcq') {
        expect(card.recall.options.length).toBeGreaterThanOrEqual(2);
        expect(card.recall.correctIndex).toBeGreaterThanOrEqual(0);
        expect(card.recall.correctIndex).toBeLessThan(card.recall.options.length);
      } else if (card.recall.kind === 'parsons') {
        expect(card.recall.blocks.length).toBeGreaterThanOrEqual(3);
      } else {
        expect(card.recall.answer.trim().length).toBeGreaterThan(5);
      }
    }
  });

  it('has exam domain weights summing to 100% for GitHub Foundations & Cybersec', () => {
    const ghSum = GITHUB_EXAM_DOMAINS.reduce((s, d) => s + d.weightPercent, 0);
    const secSum = CYBERSEC_DOMAINS.reduce((s, d) => s + d.weightPercent, 0);
    expect(ghSum).toBe(100);
    expect(secSum).toBe(100);
  });

  it('passes all testCases for every DSA codeChallenge reference solutionJs', () => {
    const codingCards = DSA_CARDS.filter((c) => Boolean(c.codeChallenge));
    expect(codingCards.length).toBeGreaterThanOrEqual(8);

    for (const card of codingCards) {
      const ch = card.codeChallenge!;
      const factory = new Function(
        `${ch.solutionJs}\nreturn ${ch.fnName};`,
      ) as () => (...args: unknown[]) => unknown;
      const fn = factory();
      expect(typeof fn).toBe('function');

      for (const tc of ch.testCases) {
        const clonedArgs = JSON.parse(JSON.stringify(tc.args)) as unknown[];
        const actual = fn(...clonedArgs);
        expect(
          deepEqual(actual, tc.expected),
          `${card.id} failed case "${tc.label}": got ${JSON.stringify(actual)}, expected ${JSON.stringify(tc.expected)}`,
        ).toBe(true);
      }
    }
  });

  it('parses custom Markdown MCQ and Flashcard decks cleanly', () => {
    const md = `
## Port 443
Domain: Networking
TLDR: HTTPS runs over TCP 443.
Q: Which port does HTTPS use?
- [ ] 80
- [x] 443

## CIA Triad
Domain: Security
Q: What does CIA stand for?
A: Confidentiality, Integrity, Availability
`;
    const parsed = parseMarkdownDeck(md, 'cybersec');
    expect(parsed).toHaveLength(2);
    expect(parsed[0].recall.kind).toBe('mcq');
    if (parsed[0].recall.kind === 'mcq') {
      expect(parsed[0].recall.correctIndex).toBe(1);
    }
    expect(parsed[1].recall.kind).toBe('flashcard');
  });
});
