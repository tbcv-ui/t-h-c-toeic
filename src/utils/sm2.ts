import type { CardStatus, FlashcardProgress, ReviewGrade } from '../types';
import { addDays } from './date';

export const DEFAULT_EASE_FACTOR = 2.5;
export const MIN_EASE_FACTOR = 1.3;
export const MAX_EASE_FACTOR = 4.0;
export const MAX_INTERVAL_DAYS = 365;

export function createInitialCardProgress(cardId: string, todayKey: string): FlashcardProgress {
  return {
    cardId,
    repetitions: 0,
    intervalDays: 0,
    easeFactor: DEFAULT_EASE_FACTOR,
    dueDate: todayKey,
    status: 'new',
    lastGrade: 'good',
    lapses: 0,
    totalReviews: 0,
  };
}

function classifyStatus(repetitions: number, intervalDays: number, grade: ReviewGrade): CardStatus {
  if (grade === 'again' || repetitions === 0) {
    return 'learning';
  }
  if (intervalDays >= 21 && repetitions >= 3) {
    return 'mastered';
  }
  if (intervalDays >= 2) {
    return 'review';
  }
  return 'learning';
}

function roundToTenth(val: number): number {
  return Math.round(val * 10) / 10;
}

export function computeNextSm2(
  current: FlashcardProgress | undefined,
  cardId: string,
  grade: ReviewGrade,
  todayKey: string,
): FlashcardProgress {
  const base = current ?? createInitialCardProgress(cardId, todayKey);
  let repetitions = base.repetitions;
  let intervalDays = base.intervalDays;
  let easeFactor = base.easeFactor;
  let lapses = base.lapses;

  if (grade === 'again') {
    repetitions = 0;
    intervalDays = 1;
    easeFactor = Math.max(MIN_EASE_FACTOR, roundToTenth(easeFactor - 0.2));
    lapses += 1;
  } else if (grade === 'hard') {
    if (repetitions === 0) {
      repetitions = 1;
      intervalDays = 1;
    } else {
      repetitions += 1;
      intervalDays = Math.max(1, Math.round(intervalDays * 1.2));
    }
    easeFactor = Math.max(MIN_EASE_FACTOR, roundToTenth(easeFactor - 0.15));
  } else if (grade === 'good') {
    if (repetitions === 0) {
      intervalDays = 1;
    } else if (repetitions === 1) {
      intervalDays = 4;
    } else {
      intervalDays = Math.max(2, Math.round(intervalDays * easeFactor));
    }
    repetitions += 1;
  } else {
    // easy
    if (repetitions === 0) {
      intervalDays = 4;
    } else if (repetitions === 1) {
      intervalDays = 10;
    } else {
      intervalDays = Math.max(4, Math.round(intervalDays * easeFactor * 1.3));
    }
    repetitions += 1;
    easeFactor = Math.min(MAX_EASE_FACTOR, roundToTenth(easeFactor + 0.15));
  }

  intervalDays = Math.min(MAX_INTERVAL_DAYS, intervalDays);
  const status = classifyStatus(repetitions, intervalDays, grade);
  const dueDate = addDays(todayKey, grade === 'again' ? 0 : intervalDays);

  return {
    cardId,
    repetitions,
    intervalDays,
    easeFactor,
    dueDate,
    status,
    lastGrade: grade,
    lapses,
    totalReviews: base.totalReviews + 1,
    updatedAt: new Date().toISOString(),
  };
}

export function previewIntervalLabel(
  current: FlashcardProgress | undefined,
  cardId: string,
  grade: ReviewGrade,
  todayKey: string,
): string {
  if (grade === 'again') {
    return 'Hôm nay';
  }
  const next = computeNextSm2(current, cardId, grade, todayKey);
  if (next.intervalDays <= 1) {
    return '1 ngày';
  }
  if (next.intervalDays < 30) {
    return `${next.intervalDays} ngày`;
  }
  const months = Math.round((next.intervalDays / 30) * 10) / 10;
  return `${months} tháng`;
}

export function isCardDue(progress: FlashcardProgress | undefined, todayKey: string): boolean {
  if (!progress) {
    return true;
  }
  return progress.dueDate <= todayKey;
}
