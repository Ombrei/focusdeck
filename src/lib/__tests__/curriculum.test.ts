import { describe, expect, it } from 'vitest';
import {
  BUILT_IN_CARDS,
  CYBERSEC_CARDS,
  CYBERSEC_DOMAINS,
  DSA_CARDS,
  FULLSTACK_DOMAINS,
  FULLSTACK_SWE_CARDS,
  GITHUB_EXAM_DOMAINS,
  GITHUB_FOUNDATIONS_CARDS,
  INTERVIEW_BIZ_CARDS,
  PAID_INTERNSHIP_TARGETS,
  RESUME_DEFENSE_CARDS,
  RESUME_DOMAINS,
  getTargetCards,
} from '../../data';
import { deepEqual } from '../codeRunner';
import { parseMarkdownDeck } from '../storage';

describe('Curriculum & Code Challenges Integrity', () => {
  it('has unique IDs and valid microNotes + recall structures across all built-in cards', () => {
    expect(RESUME_DEFENSE_CARDS.length).toBeGreaterThanOrEqual(12);
    expect(FULLSTACK_SWE_CARDS.length).toBeGreaterThanOrEqual(14);
    expect(INTERVIEW_BIZ_CARDS.length).toBeGreaterThanOrEqual(10);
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
      } else if (card.recall.kind === 'interview') {
        expect(card.recall.rubricPoints.length).toBeGreaterThanOrEqual(3);
        expect(card.recall.modelAnswer.trim().length).toBeGreaterThan(20);
        expect(card.recall.followUps.length).toBeGreaterThanOrEqual(1);
        expect([60, 90, 120]).toContain(card.recall.targetSeconds);
      } else {
        expect(card.recall.answer.trim().length).toBeGreaterThan(5);
      }
    }
  });

  it('has exam domain weights summing to 100% and >= 10 MCQs per exam track', () => {
    const ghSum = GITHUB_EXAM_DOMAINS.reduce((s, d) => s + d.weightPercent, 0);
    const secSum = CYBERSEC_DOMAINS.reduce((s, d) => s + d.weightPercent, 0);
    const resSum = RESUME_DOMAINS.reduce((s, d) => s + d.weightPercent, 0);
    const fsSum = FULLSTACK_DOMAINS.reduce((s, d) => s + d.weightPercent, 0);

    expect(ghSum).toBe(100);
    expect(secSum).toBe(100);
    expect(resSum).toBe(100);
    expect(fsSum).toBe(100);

    for (const track of ['resume', 'fullstack', 'github', 'cybersec'] as const) {
      const mcqCount = BUILT_IN_CARDS.filter(
        (c) => c.track === track && c.recall.kind === 'mcq',
      ).length;
      expect(mcqCount, `Track ${track} needs >= 10 MCQs`).toBeGreaterThanOrEqual(10);
    }
    const dsaMcqCount = BUILT_IN_CARDS.filter(
      (c) => c.track === 'dsa' && c.recall.kind === 'mcq',
    ).length;
    expect(dsaMcqCount).toBeGreaterThanOrEqual(9);
  });

  it('passes all testCases for every codeChallenge across all tracks', () => {
    const codingCards = BUILT_IN_CARDS.filter((c) => Boolean(c.codeChallenge));
    expect(codingCards.length).toBeGreaterThanOrEqual(13);

    for (const card of codingCards) {
      const ch = card.codeChallenge!;
      const factory = new Function(
        `${ch.solutionJs}\nreturn ${ch.fnName};`,
      ) as () => (...args: unknown[]) => unknown;
      const fn = factory();
      expect(typeof fn).toBe('function');
      expect(ch.solutionPy).toContain(`def ${ch.fnName}(`);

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

  it('resolves valid priorityCardIds and >= 6 cards for every paid internship target', () => {
    const builtInIds = new Set(BUILT_IN_CARDS.map((c) => c.id));
    expect(PAID_INTERNSHIP_TARGETS.length).toBeGreaterThanOrEqual(11);
    expect(PAID_INTERNSHIP_TARGETS[0].payConfidence).toBe('confirmed');

    for (const target of PAID_INTERNSHIP_TARGETS) {
      for (const id of target.priorityCardIds) {
        expect(
          builtInIds.has(id),
          `Target ${target.id} references missing card ID "${id}"`,
        ).toBe(true);
      }
      const resolved = getTargetCards(target, BUILT_IN_CARDS);
      expect(resolved.length).toBeGreaterThanOrEqual(6);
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
