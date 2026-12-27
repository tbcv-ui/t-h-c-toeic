import {
  ChevronLeft,
  ChevronRight,
  Flag,
  Headphones,
  Pause,
  Play,
  RotateCcw,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { DailyTestSet, ToeicQuestion } from '../types';
import { formatDuration } from '../utils/date';
import { TOEIC_PART_LABELS } from '../utils/scoring';
import { isSpeechSupported, speakText, stopSpeaking } from '../utils/speech';

interface PracticeTestViewProps {
  testSet: DailyTestSet;
  questions: ToeicQuestion[];
  onSubmit: (answers: Record<string, number>, durationSeconds: number) => void;
  onExit: () => void;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export function PracticeTestView({
  testSet,
  questions,
  onSubmit,
  onExit,
}: PracticeTestViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flaggedIds, setFlaggedIds] = useState<Set<string>>(() => new Set());
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [showTranscript, setShowTranscript] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [speechRate, setSpeechRate] = useState<number>(0.96);
  const [confirmExit, setConfirmExit] = useState(false);

  const startedAtRef = useRef<number>(Date.now());
  const question = questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const totalSecondsBudget = testSet.estimatedMinutes * 60;
  const remainingSeconds = Math.max(0, totalSecondsBudget - elapsedSeconds);
  const speechAvailable = isSpeechSupported();

  // Timer tick
  useEffect(() => {
    const id = window.setInterval(() => {
      setElapsedSeconds(Math.floor((Date.now() - startedAtRef.current) / 1000));
    }, 1000);
    return () => {
      window.clearInterval(id);
      stopSpeaking();
    };
  }, []);

  // Reset transcript/audio when switching questions
  useEffect(() => {
    stopSpeaking();
    setIsSpeaking(false);
    setShowTranscript(false);
  }, [currentIndex]);

  // Keyboard shortcuts: A-D select option, arrows navigate, F flags
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (confirmExit) return;

      const key = e.key.toLowerCase();
      if (key === 'a' || key === 'b' || key === 'c' || key === 'd') {
        const idx = OPTION_LETTERS.indexOf(key.toUpperCase() as 'A' | 'B' | 'C' | 'D');
        if (idx >= 0 && question) {
          setAnswers((prev) => ({ ...prev, [question.id]: idx }));
        }
      } else if (e.key === 'ArrowRight' && currentIndex < questions.length - 1) {
        setCurrentIndex((i) => i + 1);
      } else if (e.key === 'ArrowLeft' && currentIndex > 0) {
        setCurrentIndex((i) => i - 1);
      } else if (key === 'f' && question) {
        setFlaggedIds((prev) => {
          const next = new Set(prev);
          if (next.has(question.id)) next.delete(question.id);
          else next.add(question.id);
          return next;
        });
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmExit, currentIndex, question, questions.length]);

  const handleToggleAudio = () => {
    if (!question?.audioScript) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
      return;
    }
    setIsSpeaking(true);
    const started = speakText(question.audioScript, {
      rate: speechRate,
      onEnd: () => setIsSpeaking(false),
      onError: () => setIsSpeaking(false),
    });
    if (!started) {
      setIsSpeaking(false);
      setShowTranscript(true);
    }
  };

  const handleToggleFlag = () => {
    setFlaggedIds((prev) => {
      const next = new Set(prev);
      if (next.has(question.id)) next.delete(question.id);
      else next.add(question.id);
      return next;
    });
  };

  const handleSubmit = () => {
    stopSpeaking();
    const duration = Math.max(1, Math.floor((Date.now() - startedAtRef.current) / 1000));
    onSubmit(answers, duration);
  };

  if (!question) {
    return null;
  }

  const selectedOption = answers[question.id];
  const isFlagged = flaggedIds.has(question.id);

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8 space-y-6">
      {/* Top Exam Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl px-5 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => setConfirmExit(true)}
            className="text-sm font-medium text-[#475569] hover:text-[#0F172A] transition-colors cursor-pointer whitespace-nowrap"
          >
            Thoát
          </button>
          <span aria-hidden="true" className="text-[#CBD5E1]">|</span>
          <div className="min-w-0">
            <h1 className="text-sm font-semibold text-[#0F172A] truncate">{testSet.title}</h1>
            <p className="text-xs text-[#64748B] tabular-nums">
              Câu {currentIndex + 1} / {questions.length} · Đã trả lời {answeredCount}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0">
          <div className="text-right">
            <p className="text-xs text-[#64748B]">Thời gian còn lại</p>
            <p
              className={`font-mono text-sm font-semibold tabular-nums ${
                remainingSeconds < 120 ? 'text-[#BE123C]' : 'text-[#0F172A]'
              }`}
            >
              {formatDuration(remainingSeconds)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleSubmit}
            className="px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer whitespace-nowrap"
          >
            Nộp bài
          </button>
        </div>
      </div>

      {/* Inline Exit Confirmation */}
      {confirmExit && (
        <div
          role="dialog"
          aria-label="Thoát bài làm"
          className="bg-[#FFFBEB] border border-[#FDE68A] rounded-xl p-5 flex flex-wrap items-center justify-between gap-4"
        >
          <p className="text-sm text-[#78350F]">
            Rời khỏi bài luyện tập này? Các câu trả lời chưa nộp sẽ không được lưu.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setConfirmExit(false)}
              className="px-3 py-1.5 text-xs font-medium text-[#0F172A] bg-white border border-[#CBD5E1] rounded-lg cursor-pointer"
            >
              Tiếp tục làm bài
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                onExit();
              }}
              className="px-3 py-1.5 text-xs font-medium text-white bg-[#B45309] rounded-lg hover:bg-[#92400E] cursor-pointer"
            >
              Rời khỏi
            </button>
          </div>
        </div>
      )}

      {/* Progress Strip */}
      <div className="h-1.5 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
        <div
          className="h-full bg-[#1D4ED8] transition-all duration-200"
          style={{ width: `${Math.round((answeredCount / questions.length) * 100)}%` }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Question Card */}
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[#64748B]">
              {TOEIC_PART_LABELS[question.part]} · {question.targetSkill}
            </p>
            <button
              type="button"
              onClick={handleToggleFlag}
              className={`inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                isFlagged
                  ? 'border-[#F59E0B] bg-[#FFFBEB] text-[#B45309]'
                  : 'border-[#E2E8F0] text-[#475569] hover:text-[#0F172A]'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              <span>{isFlagged ? 'Đã đánh dấu' : 'Đánh dấu'}</span>
            </button>
          </div>

          {/* Listening Audio Player */}
          {question.section === 'listening' && question.audioScript && (
            <div className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleToggleAudio}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isSpeaking ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    <span>{isSpeaking ? 'Dừng nghe' : 'Nghe bài'}</span>
                  </button>
                  {speechAvailable && (
                    <button
                      type="button"
                      onClick={() => {
                        stopSpeaking();
                        setIsSpeaking(true);
                        speakText(question.audioScript!, {
                          rate: speechRate,
                          onEnd: () => setIsSpeaking(false),
                          onError: () => setIsSpeaking(false),
                        });
                      }}
                      aria-label="Phát lại audio"
                      className="inline-flex items-center justify-center w-9 h-9 text-[#475569] bg-white border border-[#CBD5E1] rounded-lg hover:text-[#0F172A] cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                    <Headphones className="w-3.5 h-3.5" />
                    <span className="sr-only">Tốc độ phát</span>
                    <select
                      aria-label="Tốc độ phát audio"
                      value={speechRate}
                      onChange={(e) => setSpeechRate(Number(e.target.value))}
                      className="bg-white border border-[#CBD5E1] rounded-md px-2 py-1 text-xs font-mono text-[#0F172A]"
                    >
                      <option value={0.85}>0.85×</option>
                      <option value={0.96}>1.0×</option>
                      <option value={1.12}>1.15×</option>
                    </select>
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowTranscript((prev) => !prev)}
                    className="text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer whitespace-nowrap"
                  >
                    {showTranscript ? 'Ẩn transcript' : 'Hiện transcript'}
                  </button>
                </div>
              </div>

              {showTranscript && (
                <p className="text-sm text-[#334155] leading-relaxed pt-3 border-t border-[#E2E8F0]">
                  {question.audioScript}
                </p>
              )}
              {!speechAvailable && !showTranscript && (
                <p className="text-xs text-[#64748B]">
                  Trình duyệt này không hỗ trợ đọc tự động. Nhấn “Hiện transcript” để xem nội dung bài nghe.
                </p>
              )}
            </div>
          )}

          {/* Reading Passage (Part 6 & 7) */}
          {question.passage && (
            <article className="bg-[#F8FAFC] border border-[#E2E8F0] rounded-xl p-5 sm:p-6 space-y-2.5">
              {question.passageTitle && (
                <h2 className="font-sans text-sm font-semibold text-[#0F172A]">{question.passageTitle}</h2>
              )}
              {question.passageMeta && (
                <p className="text-xs text-[#64748B] pb-2 border-b border-[#E2E8F0]">
                  {question.passageMeta}
                </p>
              )}
              <div className="text-sm text-[#1E293B] leading-relaxed whitespace-pre-line pt-1">
                {question.passage}
              </div>
            </article>
          )}

          {/* Question Prompt */}
          <p className="text-base sm:text-lg font-medium text-[#0F172A] leading-snug">
            {question.prompt}
          </p>

          {/* Answer Options */}
          <fieldset className="space-y-2.5">
            <legend className="sr-only">Các lựa chọn trả lời</legend>
            {question.options.map((opt, idx) => {
              const isSelected = selectedOption === idx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setAnswers((prev) => ({ ...prev, [question.id]: idx }))}
                  aria-pressed={isSelected}
                  className={`w-full text-left px-4 py-3.5 rounded-lg border transition-colors flex items-start gap-3 cursor-pointer ${
                    isSelected
                      ? 'border-[#1D4ED8] bg-[#EFF6FF] text-[#0F172A]'
                      : 'border-[#E2E8F0] bg-white text-[#334155] hover:border-[#94A3B8] hover:bg-[#F8FAFC]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md text-xs font-mono font-semibold flex items-center justify-center shrink-0 mt-0.5 ${
                      isSelected
                        ? 'bg-[#1D4ED8] text-white'
                        : 'bg-[#EFF1F5] text-[#475569]'
                    }`}
                  >
                    {OPTION_LETTERS[idx]}
                  </span>
                  <span className="text-sm leading-relaxed">{opt}</span>
                </button>
              );
            })}
          </fieldset>

          {/* Prev / Next Navigation */}
          <div className="pt-4 border-t border-[#E2E8F0] flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium text-[#475569] border border-[#E2E8F0] rounded-lg hover:bg-[#F8FAFC] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Câu trước</span>
            </button>

            <span className="hidden sm:inline text-xs text-[#64748B]">
              Phím tắt: A–D chọn · F đánh dấu · ← → chuyển câu
            </span>

            {currentIndex < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#0F172A] rounded-lg hover:bg-[#1E293B] transition-colors cursor-pointer"
              >
                <span>Câu tiếp</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSubmit}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                <span>Hoàn thành & Chấm điểm</span>
              </button>
            )}
          </div>
        </div>

        {/* Question Palette Sidebar */}
        <aside className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold text-[#0F172A]">Danh sách câu hỏi</h2>
            <span className="text-xs font-mono tabular-nums text-[#64748B]">
              {answeredCount}/{questions.length}
            </span>
          </div>

          <div className="grid grid-cols-5 sm:grid-cols-6 lg:grid-cols-4 gap-2">
            {questions.map((q, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answers[q.id] !== undefined;
              const qFlagged = flaggedIds.has(q.id);
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  aria-label={`Chuyển đến câu ${idx + 1}${isAnswered ? ', đã trả lời' : ''}${qFlagged ? ', đã đánh dấu' : ''}`}
                  className={`h-10 rounded-lg text-xs font-mono tabular-nums font-medium border transition-colors cursor-pointer relative ${
                    isCurrent
                      ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                      : isAnswered
                        ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E3A8A]'
                        : 'border-[#E2E8F0] bg-white text-[#475569] hover:border-[#94A3B8]'
                  }`}
                >
                  {idx + 1}
                  {qFlagged && (
                    <span
                      aria-hidden="true"
                      className={`absolute top-1 right-1 w-1.5 h-1.5 rounded-full ${
                        isCurrent ? 'bg-[#FDE68A]' : 'bg-[#D97706]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          <div className="pt-3 border-t border-[#E2E8F0] text-xs text-[#64748B] space-y-1.5">
            <p>Câu đã trả lời có màu xanh nhạt. Câu đánh dấu có chấm cam ở góc.</p>
            <p>Các câu bỏ trống sẽ tính là chưa đúng khi nộp bài.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
