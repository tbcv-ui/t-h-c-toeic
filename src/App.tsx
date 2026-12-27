import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { useCallback, useEffect, useState } from 'react';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { FlashcardsView } from './components/FlashcardsView';
import { Header } from './components/Header';
import { HistoryView } from './components/HistoryView';
import { PracticeTestView } from './components/PracticeTestView';
import { ResultsView } from './components/ResultsView';
import { DAILY_TEST_SETS, getQuestionsForSet } from './data/questions';
import { auth, googleProvider, testConnection } from './firebase';
import {
  DEFAULT_PROFILE,
  deleteAttemptFromFirestore,
  loadLocalState,
  loadUserDataFromFirestore,
  saveAttemptToFirestore,
  saveCardProgressToFirestore,
  saveLocalState,
  updateProfileStreakInFirestore,
  updateTargetScoreInFirestore,
} from './services/storage';
import type {
  AppView,
  DailyTestSet,
  FlashcardProgress,
  ReviewGrade,
  TestAttempt,
  UserProfile,
} from './types';
import { calculateUpdatedStreak, toDateKey } from './utils/date';
import {
  getRecommendedTestSets,
  getStageForTargetScore,
  type StudyStage,
} from './utils/roadmap';
import { scoreAttempt } from './utils/scoring';
import { computeNextSm2 } from './utils/sm2';

function makeAttemptId(): string {
  return `att_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function AppContent() {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [activeTestSet, setActiveTestSet] = useState<DailyTestSet>(DAILY_TEST_SETS[0]);
  const [reviewedAttempt, setReviewedAttempt] = useState<TestAttempt | null>(null);
  const [flashcardFilter, setFlashcardFilter] = useState<string>('stage');
  const [focusWordId, setFocusWordId] = useState<string | null>(null);

  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [syncError, setSyncError] = useState<string | null>(null);

  const [profile, setProfile] = useState<UserProfile>(() => loadLocalState().profile);
  const [attempts, setAttempts] = useState<TestAttempt[]>(() => loadLocalState().attempts);
  const [cardProgress, setCardProgress] = useState<Record<string, FlashcardProgress>>(
    () => loadLocalState().cardProgress,
  );

  const currentStage = getStageForTargetScore(profile.targetScore);
  const recommendedSets = getRecommendedTestSets(DAILY_TEST_SETS, currentStage.level);
  const primaryDailySet = recommendedSets[0] ?? DAILY_TEST_SETS[0];

  // Test Firestore connectivity once on startup
  useEffect(() => {
    void testConnection();
  }, []);

  // Auth listener with cloud hydration
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setSyncError(null);
      if (nextUser) {
        try {
          const remote = await loadUserDataFromFirestore(
            nextUser.uid,
            nextUser.displayName ?? undefined,
          );
          setProfile(remote.profile);
          setAttempts(remote.attempts);
          setCardProgress(remote.cardProgress);
        } catch {
          setSyncError('Chưa thể tải dữ liệu đám mây lúc này. Đang dùng tiến độ lưu trên thiết bị.');
        }
      }
      setAuthLoading(false);
    });
    return unsubscribe;
  }, []);

  // Persist local cache whenever guest or signed-in data changes
  useEffect(() => {
    saveLocalState(profile, attempts, cardProgress);
  }, [profile, attempts, cardProgress]);

  const handleSignIn = async () => {
    setSyncError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch {
      setSyncError('Đăng nhập bị hủy hoặc trình duyệt đã chặn cửa sổ bật lên. Bạn vẫn có thể học trực tiếp trên thiết bị.');
    }
  };

  const handleSignOut = async () => {
    setSyncError(null);
    try {
      await signOut(auth);
      setProfile(DEFAULT_PROFILE);
      const local = loadLocalState();
      setAttempts(local.attempts);
      setCardProgress(local.cardProgress);
    } catch {
      setSyncError('Chưa thể đăng xuất lúc này. Vui lòng thử lại.');
    }
  };

  const handleStartTest = useCallback((testSet: DailyTestSet) => {
    setActiveTestSet(testSet);
    setActiveView('test');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSubmitTest = useCallback(
    async (answers: Record<string, number>, durationSeconds: number) => {
      const questions = getQuestionsForSet(activeTestSet);
      const graded = scoreAttempt(questions, answers);
      const todayKey = toDateKey();

      const attempt: TestAttempt = {
        id: makeAttemptId(),
        testId: activeTestSet.id,
        testTitle: activeTestSet.title,
        dateKey: todayKey,
        totalQuestions: graded.totalQuestions,
        correctCount: graded.correctCount,
        listeningCorrect: graded.listeningCorrect,
        listeningTotal: graded.listeningTotal,
        readingCorrect: graded.readingCorrect,
        readingTotal: graded.readingTotal,
        scaledListening: graded.scaledListening,
        scaledReading: graded.scaledReading,
        scaledTotal: graded.scaledTotal,
        durationSeconds,
        answers,
        createdAtIso: new Date().toISOString(),
      };

      setAttempts((prev) => [attempt, ...prev]);
      setProfile((prev) => ({
        ...prev,
        streakDays: calculateUpdatedStreak(prev.streakDays, prev.lastStudyDate, todayKey),
        lastStudyDate: todayKey,
      }));
      setReviewedAttempt(attempt);
      setActiveView('results');
      window.scrollTo({ top: 0, behavior: 'smooth' });

      if (user) {
        try {
          await saveAttemptToFirestore(user.uid, attempt);
          const updatedProfile = await updateProfileStreakInFirestore(user.uid, profile, todayKey);
          setProfile(updatedProfile);
        } catch {
          setSyncError('Đã lưu trên máy, nhưng chưa đồng bộ được kết quả đề thi lên đám mây.');
        }
      }
    },
    [activeTestSet, profile, user],
  );

  const handleGradeCard = useCallback(
    async (cardId: string, grade: ReviewGrade) => {
      const todayKey = toDateKey();
      const next = computeNextSm2(cardProgress[cardId], cardId, grade, todayKey);

      setCardProgress((prev) => ({ ...prev, [cardId]: next }));
      setProfile((prev) => ({
        ...prev,
        streakDays: calculateUpdatedStreak(prev.streakDays, prev.lastStudyDate, todayKey),
        lastStudyDate: todayKey,
      }));

      if (user) {
        try {
          await saveCardProgressToFirestore(user.uid, next);
          if (profile.lastStudyDate !== todayKey) {
            const updatedProfile = await updateProfileStreakInFirestore(user.uid, profile, todayKey);
            setProfile(updatedProfile);
          }
        } catch {
          setSyncError('Đã lưu trên máy, nhưng chưa đồng bộ được lượt ôn từ vựng lên đám mây.');
        }
      }
    },
    [cardProgress, profile, user],
  );

  const handleDeleteAttempt = useCallback(
    async (attemptId: string) => {
      setAttempts((prev) => prev.filter((a) => a.id !== attemptId));
      if (user) {
        try {
          await deleteAttemptFromFirestore(user.uid, attemptId);
        } catch {
          setSyncError('Đã xóa trên máy, nhưng chưa thể xóa bản ghi trên đám mây.');
        }
      }
    },
    [user],
  );

  const handleUpdateTarget = useCallback(
    async (targetScore: number, dailyGoalQuestions: number, dailyGoalCards: number) => {
      setProfile((prev) => ({
        ...prev,
        targetScore,
        dailyGoalQuestions,
        dailyGoalCards,
      }));
      if (user) {
        try {
          await updateTargetScoreInFirestore(user.uid, targetScore, dailyGoalQuestions, dailyGoalCards);
        } catch {
          setSyncError('Đã cập nhật trên máy, nhưng chưa thể lưu mục tiêu lên đám mây.');
        }
      }
    },
    [user],
  );

  const handleSelectStage = useCallback(
    (stage: StudyStage) => {
      void handleUpdateTarget(stage.targetScore, stage.dailyQuestions, stage.dailyCards);
    },
    [handleUpdateTarget],
  );

  const handleInspectAttempt = useCallback((attempt: TestAttempt) => {
    const setMatch = DAILY_TEST_SETS.find((s) => s.id === attempt.testId) ?? primaryDailySet;
    setActiveTestSet(setMatch);
    setReviewedAttempt(attempt);
    setActiveView('results');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [primaryDailySet]);

  const handleOpenFlashcards = useCallback((deckFilter = 'stage') => {
    setFlashcardFilter(deckFilter);
    setActiveView('flashcards');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleOpenFlashcardWord = useCallback((wordId: string) => {
    setFocusWordId(wordId);
    setActiveView('flashcards');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const clearFocusWord = useCallback(() => setFocusWordId(null), []);

  const handleNavigate = (view: AppView) => {
    if (view === 'test') {
      handleStartTest(primaryDailySet);
      return;
    }
    setActiveView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9]">
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        onStartDailyTest={() => handleStartTest(primaryDailySet)}
      />

      <main className="flex-1">
        {activeView === 'dashboard' && (
          <DashboardView
            profile={profile}
            attempts={attempts}
            cardProgress={cardProgress}
            user={user}
            authLoading={authLoading}
            syncError={syncError}
            onSignIn={handleSignIn}
            onSignOut={handleSignOut}
            onStartTest={handleStartTest}
            onOpenFlashcards={handleOpenFlashcards}
            onOpenHistory={() => setActiveView('history')}
            onUpdateTarget={handleUpdateTarget}
            onSelectStage={handleSelectStage}
          />
        )}

        {activeView === 'test' && (
          <PracticeTestView
            testSet={activeTestSet}
            questions={getQuestionsForSet(activeTestSet)}
            onSubmit={handleSubmitTest}
            onExit={() => setActiveView('dashboard')}
          />
        )}

        {activeView === 'results' && reviewedAttempt && (
          <ResultsView
            attempt={reviewedAttempt}
            testSetLevel={activeTestSet.level}
            questions={getQuestionsForSet(activeTestSet)}
            targetScore={profile.targetScore}
            onRetake={() => handleStartTest(activeTestSet)}
            onBackToDashboard={() => setActiveView('dashboard')}
            onOpenFlashcardWord={handleOpenFlashcardWord}
            onOpenFlashcards={() => handleOpenFlashcards('stage')}
            onSelectStage={handleSelectStage}
          />
        )}

        {activeView === 'flashcards' && (
          <FlashcardsView
            cardProgress={cardProgress}
            targetScore={profile.targetScore}
            initialFilter={flashcardFilter}
            initialFocusWordId={focusWordId}
            onGradeCard={handleGradeCard}
            onClearFocusWord={clearFocusWord}
          />
        )}

        {activeView === 'history' && (
          <HistoryView
            attempts={attempts}
            targetScore={profile.targetScore}
            onInspectAttempt={handleInspectAttempt}
            onDeleteAttempt={handleDeleteAttempt}
            onStartDailyTest={() => handleStartTest(primaryDailySet)}
          />
        )}
      </main>

      <footer className="border-t border-[#E2E8F0] bg-white mt-12">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-[#64748B]">
          <span>Band 850 · Lộ trình TOEIC từng bước 550 → 650 → 750 → 850</span>
          <span>Điểm ước tính chỉ mang tính tham khảo khi luyện tập, không phải điểm thi ETS chính thức.</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}
