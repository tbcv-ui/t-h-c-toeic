import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Cloud,
  Headphones,
  LogOut,
  Settings2,
} from 'lucide-react';
import { useState } from 'react';
import type { User } from 'firebase/auth';
import { DAILY_TEST_SETS } from '../data/questions';
import { VOCAB_CARDS } from '../data/vocabulary';
import type {
  DailyTestSet,
  FlashcardProgress,
  TestAttempt,
  ToeicLevel,
  UserProfile,
} from '../types';
import { formatShortDate, getRecentDateKeys, toDateKey } from '../utils/date';
import {
  computeStageProgressPct,
  evaluateStageReadiness,
  getRecommendedTestSets,
  getStageForTargetScore,
  isCardInLevel,
  STUDY_STAGES,
  type StudyStage,
} from '../utils/roadmap';
import { computeRollingEstimate } from '../utils/scoring';
import { isCardDue } from '../utils/sm2';

interface DashboardViewProps {
  profile: UserProfile;
  attempts: TestAttempt[];
  cardProgress: Record<string, FlashcardProgress>;
  user: User | null;
  authLoading: boolean;
  syncError: string | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onStartTest: (testSet: DailyTestSet) => void;
  onOpenFlashcards: (deckFilter?: string) => void;
  onOpenHistory: () => void;
  onUpdateTarget: (targetScore: number, dailyGoalQuestions: number, dailyGoalCards: number) => void;
  onSelectStage: (stage: StudyStage) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_toeic_study_desk_1798376958486.jpg';

const VI_WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'];

const LEVEL_SHORT_LABEL: Record<ToeicLevel, string> = {
  '550-650': '550 → 650',
  '650-750': '650 → 750',
  '750-850': '750 → 850',
};

export function DashboardView({
  profile,
  attempts,
  cardProgress,
  user,
  authLoading,
  syncError,
  onSignIn,
  onSignOut,
  onStartTest,
  onOpenFlashcards,
  onOpenHistory,
  onUpdateTarget,
  onSelectStage,
}: DashboardViewProps) {
  const [imageError, setImageError] = useState(false);
  const [editingGoal, setEditingGoal] = useState(false);
  const [showAllSets, setShowAllSets] = useState(false);
  const [draftTarget, setDraftTarget] = useState(profile.targetScore);
  const [draftQuestions, setDraftQuestions] = useState(profile.dailyGoalQuestions);
  const [draftCards, setDraftCards] = useState(profile.dailyGoalCards);

  const todayKey = toDateKey();
  const rolling = computeRollingEstimate(attempts);
  const targetScore = profile.targetScore || 650;
  const currentStage = getStageForTargetScore(targetScore);
  const stageSets = getRecommendedTestSets(DAILY_TEST_SETS, currentStage.level);
  const primarySet = stageSets[0] ?? DAILY_TEST_SETS[0];
  const visibleSets = showAllSets ? DAILY_TEST_SETS : stageSets;
  const readiness = evaluateStageReadiness(attempts, DAILY_TEST_SETS, currentStage);

  const progressPct = computeStageProgressPct(rolling.estimatedTotal, currentStage);
  const pointsGap = rolling.estimatedTotal ? currentStage.targetScore - rolling.estimatedTotal : null;

  const stageCards = VOCAB_CARDS.filter((c) => isCardInLevel(c, currentStage.level));
  const stageDueCount = stageCards.filter((c) => isCardDue(cardProgress[c.id], todayKey)).length;
  const stageMasteredCount = stageCards.filter(
    (c) => cardProgress[c.id]?.status === 'mastered',
  ).length;
  const reviewedTodayCount = Object.values(cardProgress).filter(
    (p) => p.updatedAt && p.updatedAt.slice(0, 10) === todayKey,
  ).length;
  const testsToday = attempts.filter((a) => a.dateKey === todayKey).length;
  const recentDays = getRecentDateKeys(7, todayKey);

  const handleGoalSave = (e: React.FormEvent) => {
    e.preventDefault();
    const safeTarget = Math.min(990, Math.max(400, Number(draftTarget) || 850));
    const safeQuestions = Math.min(100, Math.max(5, Number(draftQuestions) || 12));
    const safeCards = Math.min(60, Math.max(5, Number(draftCards) || 10));
    onUpdateTarget(safeTarget, safeQuestions, safeCards);
    setEditingGoal(false);
  };

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-8 space-y-9">
      {/* Quiet account & cloud-sync bar inside workspace */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[#E2E8F0]">
        <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B]">
          <span className="font-medium text-[#0F172A]">
            {formatShortDate(todayKey)}
          </span>
          <span aria-hidden="true">·</span>
          <span>{currentStage.label} ({currentStage.rangeLabel})</span>
          <span aria-hidden="true">·</span>
          <span>
            {user
              ? `Đã đồng bộ qua ${user.displayName || user.email || 'Google'}`
              : 'Đang lưu trên thiết bị này'}
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => {
              setDraftTarget(profile.targetScore);
              setDraftQuestions(profile.dailyGoalQuestions);
              setDraftCards(profile.dailyGoalCards);
              setEditingGoal((prev) => !prev);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Settings2 className="w-3.5 h-3.5" />
            <span>Mục tiêu học</span>
          </button>

          {!authLoading && (
            user ? (
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Đăng xuất</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onSignIn}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>Đăng nhập Google để đồng bộ</span>
              </button>
            )
          )}
        </div>
      </div>

      {syncError && (
        <div role="alert" className="bg-[#FFF1F2] border border-[#FECDD3] rounded-xl px-4 py-3 text-sm text-[#9F1239]">
          {syncError}
        </div>
      )}

      {/* Inline goal editor */}
      {editingGoal && (
        <form
          onSubmit={handleGoalSave}
          className="bg-white border border-[#E2E8F0] rounded-xl p-6 grid grid-cols-1 sm:grid-cols-4 gap-5 items-end"
        >
          <div>
            <label htmlFor="goal-score" className="block text-xs font-medium text-[#475569] mb-1.5">
              Điểm TOEIC mục tiêu
            </label>
            <input
              id="goal-score"
              type="number"
              min={400}
              max={990}
              step={5}
              value={draftTarget}
              onChange={(e) => setDraftTarget(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
            />
          </div>
          <div>
            <label htmlFor="goal-questions" className="block text-xs font-medium text-[#475569] mb-1.5">
              Số câu mỗi ngày
            </label>
            <input
              id="goal-questions"
              type="number"
              min={5}
              max={100}
              value={draftQuestions}
              onChange={(e) => setDraftQuestions(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
            />
          </div>
          <div>
            <label htmlFor="goal-cards" className="block text-xs font-medium text-[#475569] mb-1.5">
              Số thẻ từ vựng mỗi ngày
            </label>
            <input
              id="goal-cards"
              type="number"
              min={5}
              max={60}
              value={draftCards}
              onChange={(e) => setDraftCards(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm font-mono tabular-nums bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg text-[#0F172A]"
            />
          </div>
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer whitespace-nowrap"
            >
              Lưu mục tiêu
            </button>
            <button
              type="button"
              onClick={() => setEditingGoal(false)}
              className="px-3 py-2 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
            >
              Hủy
            </button>
          </div>
        </form>
      )}

      {/* Editorial 2-Column Hero Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-6 flex flex-col justify-between bg-white border border-[#E2E8F0] rounded-xl p-8 sm:p-10">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] mb-3">
              {currentStage.label} · {testsToday > 0 ? 'Đã hoàn thành đề hôm nay' : 'Học từng bước vững chắc'}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-[#0F172A] leading-[1.2] mb-4">
              {currentStage.shortTitle}
            </h1>
            <p className="text-base text-[#475569] leading-relaxed max-w-lg mb-6">
              {currentStage.description}
            </p>
          </div>

          <div className="space-y-6">
            {/* Target Score Meter */}
            <div>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-xs font-medium text-[#475569]">
                  {rolling.estimatedTotal !== null
                    ? `Tiến độ chặng ${currentStage.rangeLabel}`
                    : `Mốc chặng hiện tại: ${currentStage.rangeLabel}`}
                </span>
                <span className="text-sm font-mono tabular-nums text-[#0F172A]">
                  {rolling.estimatedTotal !== null ? rolling.estimatedTotal : currentStage.fromScore} / {currentStage.targetScore}
                </span>
              </div>
              <div className="h-2 w-full bg-[#EFF1F5] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#1D4ED8] rounded-full transition-all duration-300"
                  style={{ width: `${Math.max(rolling.estimatedTotal ? 6 : 8, progressPct)}%` }}
                />
              </div>
              <p className="mt-2 text-xs text-[#64748B]">
                {pointsGap === null
                  ? `Bắt đầu từ bộ đề ${currentStage.rangeLabel} để đo đúng năng lực trước khi tăng dần độ khó.`
                  : pointsGap > 0
                    ? `Còn ${pointsGap} điểm nữa để hoàn thành chặng ${currentStage.targetScore}. Trọng tâm: ${currentStage.focusSkills}.`
                    : `Bạn đã vượt mốc ${currentStage.targetScore}! Khi thấy tự tin, hãy chuyển sang chặng kế tiếp.`}
              </p>
            </div>

            {/* Primary CTA */}
            <div className="flex flex-wrap items-center gap-4 pt-1">
              <button
                type="button"
                onClick={() => onStartTest(primarySet)}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Bắt đầu đề {currentStage.rangeLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => onOpenFlashcards('stage')}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0F172A] border border-[#CBD5E1] rounded-lg hover:bg-[#F8FAFC] transition-colors cursor-pointer whitespace-nowrap"
              >
                <span>Ôn {stageDueCount} từ chặng này</span>
              </button>
            </div>
          </div>
        </div>

        {/* Hero Editorial Image */}
        <div className="lg:col-span-6 rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#E2E8F0] min-h-[260px] lg:min-h-full">
          {!imageError ? (
            <img
              src={HERO_IMAGE}
              alt="Bàn học hiện đại ngập ánh sáng tự nhiên với sổ tay, bút máy và sổ xanh navy"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#EFF6FF] to-[#E2E8F0] flex flex-col items-center justify-center p-8 text-center">
              <BookOpen className="w-10 h-10 text-[#1D4ED8] mb-3" />
              <p className="font-display text-lg font-medium text-[#0F172A]">Luyện TOEIC mỗi ngày</p>
              <p className="text-sm text-[#475569] mt-1">Nghe hiểu, Đọc hiểu & Từ vựng</p>
            </div>
          )}
        </div>
      </section>

      {/* Step-by-Step 3-Stage Roadmap Selector */}
      <section aria-label="Lộ trình nâng điểm từng chặng" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
            Lộ trình nâng điểm từng chặng
          </h2>
          <span className="text-xs text-[#64748B]">
            Chọn chặng phù hợp để hệ thống điều chỉnh độ khó đề & từ vựng
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {STUDY_STAGES.map((stage) => {
            const isActive = stage.id === currentStage.id;
            const isPassed = stage.step < currentStage.step;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => {
                  onSelectStage(stage);
                  setShowAllSets(false);
                }}
                aria-pressed={isActive}
                className={`text-left rounded-xl border p-5 transition-colors cursor-pointer flex flex-col justify-between gap-3 ${
                  isActive
                    ? 'bg-white border-[#1D4ED8] ring-1 ring-[#1D4ED8]/20'
                    : 'bg-white border-[#E2E8F0] hover:border-[#94A3B8]'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className={isActive ? 'font-semibold text-[#1D4ED8]' : 'text-[#64748B]'}>
                      {stage.label}
                    </span>
                    {isPassed ? (
                      <span className="inline-flex items-center gap-1 text-[#059669] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Đã qua</span>
                      </span>
                    ) : isActive ? (
                      <span className="font-medium text-[#1D4ED8]">Đang học</span>
                    ) : (
                      <span className="text-[#94A3B8]">Tiếp theo</span>
                    )}
                  </div>
                  <p className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
                    {stage.rangeLabel}
                  </p>
                  <p className="text-xs text-[#475569] leading-relaxed">
                    {stage.focusSkills}
                  </p>
                </div>
                <p className="text-xs font-mono tabular-nums text-[#64748B] pt-2 border-t border-[#F1F5F9]">
                  Gợi ý: Nghe {stage.listeningTarget} · Đọc {stage.readingTarget}
                </p>
              </button>
            );
          })}
        </div>

        {readiness.readyToAdvance && readiness.nextStage && (
          <div className="bg-[#ECFDF5] border border-[#A7F3D0] rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-0.5">
              <p className="text-sm font-semibold text-[#065F46]">
                Bạn đã sẵn sàng lên {readiness.nextStage.label} ({readiness.nextStage.rangeLabel})
              </p>
              <p className="text-xs text-[#047857]">
                Độ chính xác trung bình của bạn ở chặng {currentStage.rangeLabel} đạt {readiness.averageAccuracyPct}% sau {readiness.attemptsInStage} lượt làm đề.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                onSelectStage(readiness.nextStage!);
                setShowAllSets(false);
              }}
              className="px-4 py-2 text-xs font-medium text-white bg-[#059669] rounded-lg hover:bg-[#047857] transition-colors cursor-pointer whitespace-nowrap"
            >
              Chuyển lên {readiness.nextStage.rangeLabel}
            </button>
          </div>
        )}
      </section>

      {/* Full-Width 4-Column KPI Strip */}
      <section
        aria-label="Tóm tắt tiến độ học"
        className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#E2E8F0] divide-y lg:divide-y-0 lg:divide-x divide-[#E2E8F0] bg-white rounded-xl border"
      >
        <div className="p-6">
          <p className="text-xs text-[#64748B] mb-2">Điểm ước tính</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-[#0F172A]">
            {rolling.estimatedTotal ?? '—'}
          </p>
          <p className="text-xs text-[#64748B] mt-1.5 tabular-nums">
            {rolling.estimatedListening !== null && rolling.estimatedReading !== null
              ? `Nghe ${rolling.estimatedListening} · Đọc ${rolling.estimatedReading}`
              : `Mục tiêu chặng ${currentStage.targetScore}`}
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs text-[#64748B] mb-2">Chuỗi học tập</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-[#0F172A]">
            {profile.streakDays}
            <span className="text-base font-normal text-[#64748B] ml-1.5">ngày</span>
          </p>
          <p className="text-xs text-[#64748B] mt-1.5">
            {testsToday} đề đã làm hôm nay
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs text-[#64748B] mb-2">Từ cần ôn (chặng này)</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-[#0F172A]">{stageDueCount}</p>
          <p className="text-xs text-[#64748B] mt-1.5 tabular-nums">
            {reviewedTodayCount} / {profile.dailyGoalCards} mục tiêu ngày
          </p>
        </div>

        <div className="p-6">
          <p className="text-xs text-[#64748B] mb-2">Từ vựng chặng đã thuộc</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-[#0F172A]">
            {stageMasteredCount}
            <span className="text-base font-normal text-[#64748B] ml-1">/ {stageCards.length}</span>
          </p>
          <p className="text-xs text-[#64748B] mt-1.5">
            Mức {currentStage.recommendedBands.join(' · ')}
          </p>
        </div>
      </section>

      {/* Daily Practice Sets & 7-Day Rhythm */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Practice Test Sets */}
        <div className="lg:col-span-8 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
              {showAllSets ? 'Toàn bộ bộ đề theo lộ trình' : `Bộ đề chặng ${currentStage.rangeLabel}`}
            </h2>
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setShowAllSets((prev) => !prev)}
                className="text-xs font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
              >
                {showAllSets ? 'Chỉ xem chặng hiện tại' : 'Xem cả 3 chặng'}
              </button>
              <button
                type="button"
                onClick={onOpenHistory}
                className="text-sm font-medium text-[#1D4ED8] hover:text-[#1E40AF] transition-colors cursor-pointer"
              >
                Xem lịch sử điểm
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
            {visibleSets.map((set, index) => {
              const setAttempts = attempts.filter((a) => a.testId === set.id);
              const best = setAttempts.length > 0
                ? Math.max(...setAttempts.map((a) => a.scaledTotal))
                : null;
              return (
                <div
                  key={set.id}
                  className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#64748B] mb-1.5">
                      <span>0{index + 1}. {set.questionIds.length} câu</span>
                      <span aria-hidden="true">·</span>
                      <span>~{set.estimatedMinutes} phút</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono text-[#1D4ED8]">
                        {LEVEL_SHORT_LABEL[set.level]}
                      </span>
                      {best !== null && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#059669] font-medium tabular-nums">
                            Cao nhất {best}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-base font-semibold text-[#0F172A]">{set.title}</h3>
                    <p className="text-sm text-[#475569] mt-1">{set.subtitle}</p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onStartTest(set)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-[#0F172A] border border-[#CBD5E1] rounded-lg hover:border-[#1D4ED8] hover:text-[#1D4ED8] transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    {set.id.includes('listening') ? (
                      <Headphones className="w-4 h-4" />
                    ) : (
                      <BookOpen className="w-4 h-4" />
                    )}
                    <span>{setAttempts.length > 0 ? 'Làm lại' : 'Bắt đầu'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* 7-Day Activity Rhythm */}
        <div className="lg:col-span-4 space-y-5">
          <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
            Nhịp học 7 ngày
          </h2>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6">
            <div className="grid grid-cols-7 gap-2 items-end h-28">
              {recentDays.map((dayKey) => {
                const count = attempts.filter((a) => a.dateKey === dayKey).length;
                const cardReviewsOnDay = Object.values(cardProgress).filter(
                  (p) => p.updatedAt && p.updatedAt.slice(0, 10) === dayKey,
                ).length;
                const score = count * 3 + Math.min(cardReviewsOnDay, 5);
                const heightPct = score > 0 ? Math.min(100, 22 + score * 10) : 10;
                const dayLabel = VI_WEEKDAYS[new Date(`${dayKey}T12:00:00`).getDay()];
                const isToday = dayKey === todayKey;

                return (
                  <div key={dayKey} className="flex flex-col items-center gap-2 h-full justify-end">
                    <div
                      title={`${formatShortDate(dayKey)}: ${count} đề, ${cardReviewsOnDay} thẻ`}
                      className={`w-full rounded-md transition-colors ${
                        score > 0 ? 'bg-[#1D4ED8]' : 'bg-[#EFF1F5]'
                      }`}
                      style={{ height: `${heightPct}%` }}
                    />
                    <span
                      className={`text-xs font-mono ${
                        isToday ? 'text-[#0F172A] font-semibold' : 'text-[#64748B]'
                      }`}
                    >
                      {dayLabel}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#E2E8F0] space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#475569]">Tổng số đề đã làm</span>
                <span className="font-mono tabular-nums text-[#0F172A] font-medium">
                  {attempts.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#475569]">Từ đã ôn tập</span>
                <span className="font-mono tabular-nums text-[#0F172A] font-medium">
                  {Object.keys(cardProgress).length} / {VOCAB_CARDS.length}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#475569]">Phân bổ mục tiêu</span>
                <span className="font-mono tabular-nums text-[#0F172A] font-medium">
                  Nghe {currentStage.listeningTarget} · Đọc {currentStage.readingTarget}
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
