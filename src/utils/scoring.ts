import type { TestAttempt, ToeicPart, ToeicQuestion } from '../types';

export function roundToFive(value: number): number {
  return Math.round(value / 5) * 5;
}

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

/**
 * Estimates TOEIC section scaled score (5-495) from accuracy ratio.
 * Reflects the real ETS non-linear curve where strong accuracy in the 70-90%
 * range maps sharply toward 380-465 per section (target 850 total).
 */
export function estimateSectionScaledScore(correct: number, total: number): number {
  if (total <= 0) {
    return 250;
  }
  const ratio = clamp(correct / total, 0, 1);
  // Smooth calibrated curve matching realistic TOEIC score bands
  let raw: number;
  if (ratio >= 0.95) {
    raw = 480 + ((ratio - 0.95) / 0.05) * 15;
  } else if (ratio >= 0.8) {
    raw = 415 + ((ratio - 0.8) / 0.15) * 65;
  } else if (ratio >= 0.6) {
    raw = 305 + ((ratio - 0.6) / 0.2) * 110;
  } else if (ratio >= 0.35) {
    raw = 175 + ((ratio - 0.35) / 0.25) * 130;
  } else {
    raw = 5 + (ratio / 0.35) * 170;
  }
  return clamp(roundToFive(raw), 5, 495);
}

export interface PartAccuracy {
  part: ToeicPart;
  label: string;
  section: 'listening' | 'reading';
  correct: number;
  total: number;
  accuracyPct: number;
}

export const TOEIC_PART_LABELS: Record<ToeicPart, string> = {
  2: 'Part 2 · Hỏi – Đáp',
  3: 'Part 3 · Hội thoại ngắn',
  4: 'Part 4 · Bài nói ngắn',
  5: 'Part 5 · Hoàn thành câu',
  6: 'Part 6 · Hoàn thành đoạn văn',
  7: 'Part 7 · Đọc hiểu',
};

export function scoreAttempt(
  questions: ToeicQuestion[],
  answers: Record<string, number>,
): {
  totalQuestions: number;
  correctCount: number;
  listeningCorrect: number;
  listeningTotal: number;
  readingCorrect: number;
  readingTotal: number;
  scaledListening: number;
  scaledReading: number;
  scaledTotal: number;
  partBreakdown: PartAccuracy[];
} {
  let correctCount = 0;
  let listeningCorrect = 0;
  let listeningTotal = 0;
  let readingCorrect = 0;
  let readingTotal = 0;

  const partMap = new Map<ToeicPart, { correct: number; total: number; section: 'listening' | 'reading' }>();

  for (const q of questions) {
    const isCorrect = answers[q.id] === q.correctIndex;
    if (isCorrect) {
      correctCount += 1;
    }
    if (q.section === 'listening') {
      listeningTotal += 1;
      if (isCorrect) listeningCorrect += 1;
    } else {
      readingTotal += 1;
      if (isCorrect) readingCorrect += 1;
    }
    const existing = partMap.get(q.part) ?? { correct: 0, total: 0, section: q.section };
    existing.total += 1;
    if (isCorrect) existing.correct += 1;
    partMap.set(q.part, existing);
  }

  const scaledListening = listeningTotal > 0 ? estimateSectionScaledScore(listeningCorrect, listeningTotal) : 0;
  const scaledReading = readingTotal > 0 ? estimateSectionScaledScore(readingCorrect, readingTotal) : 0;

  // For single-section drills, project the untested section from neutral 425 baseline only when showing total;
  // for stored attempt fields keep valid range 5-495 per Firestore rules.
  const safeListening = listeningTotal > 0 ? scaledListening : 380;
  const safeReading = readingTotal > 0 ? scaledReading : 380;
  const scaledTotal = clamp(safeListening + safeReading, 10, 990);

  const partBreakdown: PartAccuracy[] = Array.from(partMap.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([part, stats]) => ({
      part,
      label: TOEIC_PART_LABELS[part],
      section: stats.section,
      correct: stats.correct,
      total: stats.total,
      accuracyPct: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    }));

  return {
    totalQuestions: questions.length,
    correctCount,
    listeningCorrect,
    listeningTotal,
    readingCorrect,
    readingTotal,
    scaledListening: safeListening,
    scaledReading: safeReading,
    scaledTotal,
    partBreakdown,
  };
}

export function computeRollingEstimate(attempts: TestAttempt[]): {
  estimatedTotal: number | null;
  estimatedListening: number | null;
  estimatedReading: number | null;
  deltaFromLast: number | null;
} {
  if (attempts.length === 0) {
    return {
      estimatedTotal: null,
      estimatedListening: null,
      estimatedReading: null,
      deltaFromLast: null,
    };
  }

  const sorted = [...attempts].sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  const recent = sorted.slice(0, 5);
  const avgListening = roundToFive(
    recent.reduce((sum, a) => sum + a.scaledListening, 0) / recent.length,
  );
  const avgReading = roundToFive(
    recent.reduce((sum, a) => sum + a.scaledReading, 0) / recent.length,
  );
  const estimatedTotal = clamp(avgListening + avgReading, 10, 990);

  const deltaFromLast = sorted.length >= 2 ? sorted[0].scaledTotal - sorted[1].scaledTotal : null;

  return {
    estimatedTotal,
    estimatedListening: clamp(avgListening, 5, 495),
    estimatedReading: clamp(avgReading, 5, 495),
    deltaFromLast,
  };
}

export function computeOverallPartBreakdown(
  attempts: TestAttempt[],
  questionById: Map<string, ToeicQuestion>,
  testSetQuestionIds?: Map<string, string[]>,
): PartAccuracy[] {
  const counts = new Map<ToeicPart, { correct: number; total: number; section: 'listening' | 'reading' }>();
  for (const attempt of attempts) {
    const qIds = testSetQuestionIds?.get(attempt.testId) ?? Object.keys(attempt.answers);
    for (const qId of qIds) {
      const q = questionById.get(qId);
      if (!q) continue;
      const entry = counts.get(q.part) ?? { correct: 0, total: 0, section: q.section };
      entry.total += 1;
      if (attempt.answers[qId] === q.correctIndex) {
        entry.correct += 1;
      }
      counts.set(q.part, entry);
    }
  }
  return Array.from(counts.entries())
    .sort((a, b) => a[0] - b[0])
    .map(([part, stats]) => ({
      part,
      label: TOEIC_PART_LABELS[part],
      section: stats.section,
      correct: stats.correct,
      total: stats.total,
      accuracyPct: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
    }));
}
