import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import type { FlashcardProgress, TestAttempt, UserProfile } from '../types';
import { calculateUpdatedStreak, toDateKey } from '../utils/date';

const LOCAL_KEYS = {
  profile: 'band850_profile_v1',
  attempts: 'band850_attempts_v1',
  cards: 'band850_cards_v1',
  stageInitialized: 'band850_stage_550_init_v1',
};

export const DEFAULT_PROFILE: UserProfile = {
  displayName: 'Học viên TOEIC',
  targetScore: 650,
  dailyGoalQuestions: 10,
  dailyGoalCards: 8,
  streakDays: 0,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadLocalState(): {
  profile: UserProfile;
  attempts: TestAttempt[];
  cardProgress: Record<string, FlashcardProgress>;
} {
  let profile = safeReadJson<UserProfile>(LOCAL_KEYS.profile, DEFAULT_PROFILE);
  try {
    if (!localStorage.getItem(LOCAL_KEYS.stageInitialized)) {
      if (profile.targetScore === 850) {
        profile = {
          ...profile,
          targetScore: 650,
          dailyGoalQuestions: 10,
          dailyGoalCards: 8,
        };
        safeWriteJson(LOCAL_KEYS.profile, profile);
      }
      localStorage.setItem(LOCAL_KEYS.stageInitialized, '1');
    }
  } catch {
    // Ignore storage errors
  }

  return {
    profile,
    attempts: safeReadJson<TestAttempt[]>(LOCAL_KEYS.attempts, []),
    cardProgress: safeReadJson<Record<string, FlashcardProgress>>(LOCAL_KEYS.cards, {}),
  };
}

export function saveLocalState(
  profile: UserProfile,
  attempts: TestAttempt[],
  cardProgress: Record<string, FlashcardProgress>,
): void {
  safeWriteJson(LOCAL_KEYS.profile, profile);
  safeWriteJson(LOCAL_KEYS.attempts, attempts);
  safeWriteJson(LOCAL_KEYS.cards, cardProgress);
}

export async function loadUserDataFromFirestore(userId: string, fallbackDisplayName?: string): Promise<{
  profile: UserProfile;
  attempts: TestAttempt[];
  cardProgress: Record<string, FlashcardProgress>;
}> {
  const userPath = `users/${userId}`;
  let profile: UserProfile = {
    ...DEFAULT_PROFILE,
    displayName: (fallbackDisplayName || 'Học viên TOEIC').slice(0, 100),
  };

  try {
    const profileSnap = await getDoc(doc(db, 'users', userId));
    if (profileSnap.exists()) {
      const data = profileSnap.data();
      profile = {
        displayName: typeof data.displayName === 'string' ? data.displayName : profile.displayName,
        targetScore: typeof data.targetScore === 'number' ? data.targetScore : 650,
        dailyGoalQuestions: typeof data.dailyGoalQuestions === 'number' ? data.dailyGoalQuestions : 10,
        dailyGoalCards: typeof data.dailyGoalCards === 'number' ? data.dailyGoalCards : 8,
        streakDays: typeof data.streakDays === 'number' ? data.streakDays : 0,
        lastStudyDate: typeof data.lastStudyDate === 'string' ? data.lastStudyDate : undefined,
      };
    } else {
      await setDoc(doc(db, 'users', userId), {
        ownerId: userId,
        displayName: profile.displayName,
        targetScore: profile.targetScore,
        dailyGoalQuestions: profile.dailyGoalQuestions,
        dailyGoalCards: profile.dailyGoalCards,
        streakDays: profile.streakDays,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, userPath);
  }

  const attemptsPath = `users/${userId}/testAttempts`;
  const attempts: TestAttempt[] = [];
  try {
    const q = query(
      collection(db, 'users', userId, 'testAttempts'),
      orderBy('createdAt', 'desc'),
      limit(50),
    );
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      const data = d.data();
      const createdAtIso =
        data.createdAt && typeof data.createdAt.toDate === 'function'
          ? data.createdAt.toDate().toISOString()
          : new Date().toISOString();
      attempts.push({
        id: d.id,
        testId: String(data.testId ?? 'daily_balanced_01'),
        testTitle: String(data.testTitle ?? 'Đề luyện tập mỗi ngày'),
        dateKey: String(data.dateKey ?? toDateKey()),
        totalQuestions: Number(data.totalQuestions ?? 0),
        correctCount: Number(data.correctCount ?? 0),
        listeningCorrect: Number(data.listeningCorrect ?? 0),
        listeningTotal: Number(data.listeningTotal ?? 0),
        readingCorrect: Number(data.readingCorrect ?? 0),
        readingTotal: Number(data.readingTotal ?? 0),
        scaledListening: Number(data.scaledListening ?? 380),
        scaledReading: Number(data.scaledReading ?? 380),
        scaledTotal: Number(data.scaledTotal ?? 760),
        durationSeconds: Number(data.durationSeconds ?? 0),
        answers: (data.answers as Record<string, number>) ?? {},
        createdAtIso,
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, attemptsPath);
  }

  const cardsPath = `users/${userId}/flashcardProgress`;
  const cardProgress: Record<string, FlashcardProgress> = {};
  try {
    const q = query(collection(db, 'users', userId, 'flashcardProgress'), limit(200));
    const snap = await getDocs(q);
    for (const d of snap.docs) {
      const data = d.data();
      cardProgress[d.id] = {
        cardId: String(data.cardId ?? d.id),
        repetitions: Number(data.repetitions ?? 0),
        intervalDays: Number(data.intervalDays ?? 0),
        easeFactor: Number(data.easeFactor ?? 2.5),
        dueDate: String(data.dueDate ?? toDateKey()),
        status: data.status ?? 'learning',
        lastGrade: data.lastGrade ?? 'good',
        lapses: Number(data.lapses ?? 0),
        totalReviews: Number(data.totalReviews ?? 0),
      };
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, cardsPath);
  }

  return { profile, attempts, cardProgress };
}

export async function saveAttemptToFirestore(userId: string, attempt: TestAttempt): Promise<void> {
  const path = `users/${userId}/testAttempts/${attempt.id}`;
  try {
    await setDoc(doc(db, 'users', userId, 'testAttempts', attempt.id), {
      ownerId: userId,
      testId: attempt.testId,
      testTitle: attempt.testTitle.slice(0, 120),
      dateKey: attempt.dateKey,
      totalQuestions: Math.round(attempt.totalQuestions),
      correctCount: Math.round(attempt.correctCount),
      listeningCorrect: Math.round(attempt.listeningCorrect),
      listeningTotal: Math.round(attempt.listeningTotal),
      readingCorrect: Math.round(attempt.readingCorrect),
      readingTotal: Math.round(attempt.readingTotal),
      scaledListening: Math.round(attempt.scaledListening),
      scaledReading: Math.round(attempt.scaledReading),
      scaledTotal: Math.round(attempt.scaledTotal),
      durationSeconds: Math.min(14400, Math.max(0, Math.round(attempt.durationSeconds))),
      answers: attempt.answers,
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAttemptFromFirestore(userId: string, attemptId: string): Promise<void> {
  const path = `users/${userId}/testAttempts/${attemptId}`;
  try {
    await deleteDoc(doc(db, 'users', userId, 'testAttempts', attemptId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveCardProgressToFirestore(
  userId: string,
  progress: FlashcardProgress,
): Promise<void> {
  const path = `users/${userId}/flashcardProgress/${progress.cardId}`;
  try {
    const ref = doc(db, 'users', userId, 'flashcardProgress', progress.cardId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        repetitions: Math.round(progress.repetitions),
        intervalDays: progress.intervalDays,
        easeFactor: progress.easeFactor,
        dueDate: progress.dueDate,
        status: progress.status,
        lastGrade: progress.lastGrade,
        lapses: Math.round(progress.lapses),
        totalReviews: Math.round(progress.totalReviews),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ownerId: userId,
        cardId: progress.cardId,
        repetitions: Math.round(progress.repetitions),
        intervalDays: progress.intervalDays,
        easeFactor: progress.easeFactor,
        dueDate: progress.dueDate,
        status: progress.status,
        lastGrade: progress.lastGrade,
        lapses: Math.round(progress.lapses),
        totalReviews: Math.round(progress.totalReviews),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateProfileStreakInFirestore(
  userId: string,
  currentProfile: UserProfile,
  todayKey: string,
): Promise<UserProfile> {
  const nextStreak = calculateUpdatedStreak(
    currentProfile.streakDays,
    currentProfile.lastStudyDate,
    todayKey,
  );
  const updated: UserProfile = {
    ...currentProfile,
    streakDays: nextStreak,
    lastStudyDate: todayKey,
  };
  const path = `users/${userId}`;
  try {
    await updateDoc(doc(db, 'users', userId), {
      streakDays: nextStreak,
      lastStudyDate: todayKey,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
  return updated;
}

export async function updateTargetScoreInFirestore(
  userId: string,
  targetScore: number,
  dailyGoalQuestions: number,
  dailyGoalCards: number,
): Promise<void> {
  const path = `users/${userId}`;
  try {
    await updateDoc(doc(db, 'users', userId), {
      targetScore: Math.min(990, Math.max(10, Math.round(targetScore))),
      dailyGoalQuestions: Math.min(200, Math.max(5, Math.round(dailyGoalQuestions))),
      dailyGoalCards: Math.min(200, Math.max(5, Math.round(dailyGoalCards))),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
