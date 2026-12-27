import { ArrowLeft, BookOpen, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { useState } from 'react';
import { VOCAB_CARDS } from '../data/vocabulary';
import type { TestAttempt, ToeicLevel, ToeicQuestion } from '../types';
import { formatDuration, formatShortDate } from '../utils/date';
import { getStageById, getStageForTargetScore, type StudyStage } from '../utils/roadmap';
import { scoreAttempt, TOEIC_PART_LABELS } from '../utils/scoring';

interface ResultsViewProps {
  attempt: TestAttempt;
  testSetLevel: ToeicLevel;
  questions: ToeicQuestion[];
  targetScore: number;
  onRetake: () => void;
  onBackToDashboard: () => void;
  onOpenFlashcardWord: (wordId: string) => void;
  onOpenFlashcards: () => void;
  onSelectStage: (stage: StudyStage) => void;
}

const LETTERS = ['A', 'B', 'C', 'D'] as const;
const VOCAB_BY_ID = new Map(VOCAB_CARDS.map((c) => [c.id, c]));

export function ResultsView({
  attempt,
  testSetLevel,
  questions,
  targetScore,
  onRetake,
  onBackToDashboard,
  onOpenFlashcardWord,
  onOpenFlashcards,
  onSelectStage,
}: ResultsViewProps) {
  const [filterMode, setFilterMode] = useState<'all' | 'incorrect' | 'correct'>('all');

  const graded = scoreAttempt(questions, attempt.answers);
  const currentStage = getStageForTargetScore(targetScore);
  const nextStage = currentStage.nextStageId
    ? getStageById(currentStage.nextStageId)
    : undefined;
  const gap = currentStage.targetScore - attempt.scaledTotal;
  const accuracyPct =
    attempt.totalQuestions > 0
      ? Math.round((attempt.correctCount / attempt.totalQuestions) * 100)
      : 0;
  const canSuggestNextStage =
    Boolean(nextStage) && testSetLevel === currentStage.level && accuracyPct >= 75;

  const filteredQuestions = questions.filter((q) => {
    const isCorrect = attempt.answers[q.id] === q.correctIndex;
    if (filterMode === 'incorrect') return !isCorrect;
    if (filterMode === 'correct') return isCorrect;
    return true;
  });

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 sm:py-10 space-y-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Về trang Tổng quan</span>
        </button>

        <button
          type="button"
          onClick={onRetake}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[#0F172A] border border-[#CBD5E1] rounded-lg hover:bg-white transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Làm lại bộ đề này</span>
        </button>
      </div>

      {/* Score Summary Card */}
      <section className="bg-white border border-[#E2E8F0] rounded-xl p-8 sm:p-10 space-y-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-[#E2E8F0]">
          <div>
            <p className="text-xs text-[#64748B] mb-2">
              {attempt.testTitle} · {formatShortDate(attempt.dateKey)} · {formatDuration(attempt.durationSeconds)}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F172A]">
              Điểm ước tính:{' '}
              <span className="font-mono tabular-nums text-[#1D4ED8]">{attempt.scaledTotal}</span>
            </h1>
            <p className="text-sm text-[#475569] mt-2">
              {gap > 0
                ? `Thấp hơn mốc ${currentStage.label} (${currentStage.targetScore}) khoảng ${gap} điểm. Cứ luyện chắc từng Part, điểm sẽ tăng đều.`
                : `Vượt mốc ${currentStage.targetScore} khoảng ${Math.abs(gap)} điểm! Độ chính xác rất ổn định.`}
            </p>
            <div className="flex flex-wrap items-center gap-3 mt-4">
              {canSuggestNextStage && nextStage ? (
                <button
                  type="button"
                  onClick={() => {
                    onSelectStage(nextStage);
                    onBackToDashboard();
                  }}
                  className="px-4 py-2 text-xs font-medium text-white bg-[#059669] rounded-lg hover:bg-[#047857] transition-colors cursor-pointer"
                >
                  Thử sức lên {nextStage.rangeLabel}
                </button>
              ) : accuracyPct < 60 ? (
                <button
                  type="button"
                  onClick={onOpenFlashcards}
                  className="px-4 py-2 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] border border-[#BFDBFE] rounded-lg hover:bg-[#DBEAFE] transition-colors cursor-pointer"
                >
                  Ôn lại từ vựng chặng {currentStage.rangeLabel}
                </button>
              ) : null}
            </div>
          </div>

          <div className="flex items-center gap-8 shrink-0">
            <div>
              <p className="text-xs text-[#64748B] mb-1">Chính xác</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
                {accuracyPct}%
              </p>
              <p className="text-xs text-[#64748B] tabular-nums">
                {attempt.correctCount}/{attempt.totalQuestions} câu đúng
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B] mb-1">Nghe (L)</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
                {attempt.scaledListening}
              </p>
              <p className="text-xs text-[#64748B] tabular-nums">
                {attempt.listeningTotal > 0
                  ? `${attempt.listeningCorrect}/${attempt.listeningTotal} câu`
                  : 'Mốc nền'}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B] mb-1">Đọc (R)</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
                {attempt.scaledReading}
              </p>
              <p className="text-xs text-[#64748B] tabular-nums">
                {attempt.readingTotal > 0
                  ? `${attempt.readingCorrect}/${attempt.readingTotal} câu`
                  : 'Mốc nền'}
              </p>
            </div>
          </div>
        </div>

        {/* Part-by-part breakdown */}
        <div className="space-y-4">
          <h2 className="font-sans text-sm font-semibold text-[#0F172A]">Độ chính xác theo từng Part</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4">
            {graded.partBreakdown.map((item) => (
              <div key={item.part} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[#334155] font-medium">{item.label}</span>
                  <span className="font-mono tabular-nums text-[#0F172A]">
                    {item.correct}/{item.total} ({item.accuracyPct}%)
                  </span>
                </div>
                <div className="h-2 bg-[#EFF1F5] rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      item.accuracyPct >= 80
                        ? 'bg-[#059669]'
                        : item.accuracyPct >= 50
                          ? 'bg-[#1D4ED8]'
                          : 'bg-[#BE123C]'
                    }`}
                    style={{ width: `${Math.max(4, item.accuracyPct)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Answer Review & Explanations */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#0F172A]">
            Giải thích chi tiết từng câu
          </h2>
          <div className="flex items-center gap-1 p-1 bg-[#EFF1F5] rounded-lg">
            {(['all', 'incorrect', 'correct'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setFilterMode(mode)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  filterMode === mode
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {mode === 'all'
                  ? `Tất cả (${questions.length})`
                  : mode === 'incorrect'
                    ? `Câu sai (${attempt.totalQuestions - attempt.correctCount})`
                    : `Câu đúng (${attempt.correctCount})`}
              </button>
            ))}
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center text-sm text-[#475569]">
            Không có câu nào khớp bộ lọc này. Chọn “Tất cả” để xem toàn bộ giải thích.
          </div>
        ) : (
          <div className="space-y-4">
            {filteredQuestions.map((q) => {
              const userChoice = attempt.answers[q.id];
              const isCorrect = userChoice === q.correctIndex;
              const qNumber = questions.findIndex((item) => item.id === q.id) + 1;
              const relatedWords = (q.relatedWordIds ?? [])
                .map((id) => VOCAB_BY_ID.get(id))
                .filter((w): w is NonNullable<typeof w> => Boolean(w));

              return (
                <article
                  key={q.id}
                  className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#64748B]">
                      Câu {qNumber} · {TOEIC_PART_LABELS[q.part]} · {q.targetSkill}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                        isCorrect ? 'text-[#059669]' : 'text-[#BE123C]'
                      }`}
                    >
                      {isCorrect ? (
                        <CheckCircle2 className="w-4 h-4" />
                      ) : (
                        <XCircle className="w-4 h-4" />
                      )}
                      <span>{isCorrect ? 'Chính xác' : userChoice === undefined ? 'Bỏ trống' : 'Chưa đúng'}</span>
                    </span>
                  </div>

                  <p className="text-sm sm:text-base font-medium text-[#0F172A] leading-snug">
                    {q.prompt}
                  </p>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div className="px-3.5 py-2.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-[#334155]">
                      <span className="text-[#64748B]">Bạn chọn: </span>
                      <span className="font-medium text-[#0F172A]">
                        {userChoice !== undefined
                          ? `${LETTERS[userChoice]}. ${q.options[userChoice]}`
                          : 'Chưa trả lời'}
                      </span>
                    </div>
                    <div className="px-3.5 py-2.5 rounded-lg bg-[#ECFDF5] border border-[#A7F3D0] text-[#065F46]">
                      <span>Đáp án đúng: </span>
                      <span className="font-semibold">
                        {LETTERS[q.correctIndex]}. {q.options[q.correctIndex]}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-[#475569] leading-relaxed pt-2 border-t border-[#F1F5F9]">
                    {q.explanation}
                  </p>

                  {relatedWords.length > 0 && (
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <span className="text-xs text-[#64748B]">Từ vựng liên quan:</span>
                      {relatedWords.map((word) => (
                        <button
                          key={word.id}
                          type="button"
                          onClick={() => onOpenFlashcardWord(word.id)}
                          className="inline-flex items-center gap-1 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline underline-offset-2 cursor-pointer"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>{word.word}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
