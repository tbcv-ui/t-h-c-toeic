import { ArrowLeft, CheckCircle2, Volume2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { VOCAB_CARDS, VOCAB_DECKS } from '../data/vocabulary';
import type { FlashcardProgress, ReviewGrade, VocabCard, VocabDeckId } from '../types';
import { toDateKey } from '../utils/date';
import { getStageForTargetScore, isCardInLevel } from '../utils/roadmap';
import { isCardDue, previewIntervalLabel } from '../utils/sm2';
import { speakText, stopSpeaking } from '../utils/speech';

interface FlashcardsViewProps {
  cardProgress: Record<string, FlashcardProgress>;
  targetScore: number;
  initialFilter?: string;
  initialFocusWordId?: string | null;
  onGradeCard: (cardId: string, grade: ReviewGrade) => void;
  onClearFocusWord: () => void;
}

type DeckFilter = 'stage' | 'due' | 'all' | 'mastered' | VocabDeckId;

const ATRIUM_IMAGE = '/src/assets/images/vocab_corporate_atrium_1798376957164.jpg';

const DECK_LABEL: Record<VocabDeckId, string> = {
  contracts: 'Hợp đồng & Pháp lý',
  finance: 'Tài chính & Kế toán',
  operations: 'Nhân sự & Vận hành',
  strategy: 'Hội họp & Chiến lược',
};

const POS_LABEL: Record<VocabCard['partOfSpeech'], string> = {
  verb: 'động từ',
  noun: 'danh từ',
  adjective: 'tính từ',
  adverb: 'trạng từ',
};

const GRADE_OPTIONS: { grade: ReviewGrade; label: string; keyHint: string; className: string }[] = [
  {
    grade: 'again',
    label: 'Học lại',
    keyHint: '1',
    className: 'border-[#FECDD3] bg-[#FFF1F2] text-[#9F1239] hover:bg-[#FFE4E6]',
  },
  {
    grade: 'hard',
    label: 'Khó',
    keyHint: '2',
    className: 'border-[#FDE68A] bg-[#FFFBEB] text-[#92400E] hover:bg-[#FEF3C7]',
  },
  {
    grade: 'good',
    label: 'Nhớ',
    keyHint: '3',
    className: 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF] hover:bg-[#DBEAFE]',
  },
  {
    grade: 'easy',
    label: 'Rất dễ',
    keyHint: '4',
    className: 'border-[#A7F3D0] bg-[#ECFDF5] text-[#065F46] hover:bg-[#D1FAE5]',
  },
];

export function FlashcardsView({
  cardProgress,
  targetScore,
  initialFilter = 'stage',
  initialFocusWordId,
  onGradeCard,
  onClearFocusWord,
}: FlashcardsViewProps) {
  const [filter, setFilter] = useState<DeckFilter>((initialFilter as DeckFilter) || 'stage');
  const [showAllBands, setShowAllBands] = useState(false);
  const [inSession, setInSession] = useState(Boolean(initialFocusWordId));
  const [sessionQueue, setSessionQueue] = useState<VocabCard[]>(() => {
    if (initialFocusWordId) {
      const target = VOCAB_CARDS.find((c) => c.id === initialFocusWordId);
      if (target) return [target];
    }
    return [];
  });
  const [sessionIndex, setSessionIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [sessionReviewed, setSessionReviewed] = useState(0);
  const [imageError, setImageError] = useState(false);

  const todayKey = toDateKey();

  // Handle jump from Results "Từ vựng liên quan"
  useEffect(() => {
    if (!initialFocusWordId) return;
    const match = VOCAB_CARDS.find((c) => c.id === initialFocusWordId);
    if (match) {
      setSessionQueue([match]);
      setSessionIndex(0);
      setIsFlipped(false);
      setSessionReviewed(0);
      setInSession(true);
      onClearFocusWord();
    }
  }, [initialFocusWordId, onClearFocusWord]);

  const currentStage = getStageForTargetScore(targetScore);

  const stageCards = useMemo(
    () => VOCAB_CARDS.filter((c) => isCardInLevel(c, currentStage.level)),
    [currentStage.level],
  );
  const activePool = showAllBands ? VOCAB_CARDS : stageCards;

  const counts = useMemo(() => {
    const due = activePool.filter((c) => isCardDue(cardProgress[c.id], todayKey)).length;
    const mastered = activePool.filter((c) => cardProgress[c.id]?.status === 'mastered').length;
    const learning = activePool.filter((c) => cardProgress[c.id]?.status === 'learning').length;
    return { due, mastered, learning, total: activePool.length };
  }, [activePool, cardProgress, todayKey]);

  const filteredCards = useMemo(() => {
    if (filter === 'stage') {
      return stageCards;
    }
    if (filter === 'due') {
      return activePool.filter((c) => isCardDue(cardProgress[c.id], todayKey));
    }
    if (filter === 'mastered') {
      return activePool.filter((c) => cardProgress[c.id]?.status === 'mastered');
    }
    if (filter === 'all') {
      return VOCAB_CARDS;
    }
    return activePool.filter((c) => c.deck === filter);
  }, [activePool, cardProgress, filter, stageCards, todayKey]);

  const activeCard = inSession ? sessionQueue[sessionIndex] : undefined;

  const startSession = (cards: VocabCard[]) => {
    if (cards.length === 0) return;
    setSessionQueue(cards);
    setSessionIndex(0);
    setIsFlipped(false);
    setSessionReviewed(0);
    setInSession(true);
  };

  const handleGrade = (grade: ReviewGrade) => {
    if (!activeCard) return;
    stopSpeaking();
    onGradeCard(activeCard.id, grade);
    setSessionReviewed((n) => n + 1);

    // If "Again", re-insert card near the end of this active session so learner practices it again
    if (grade === 'again' && sessionQueue.length > 1) {
      setSessionQueue((prev) => [...prev, activeCard]);
    }
    setIsFlipped(false);
    setSessionIndex((i) => i + 1);
  };

  // Keyboard shortcuts during active flashcard study
  useEffect(() => {
    if (!inSession || !activeCard) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === 'Space') {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (isFlipped) {
        if (e.key === '1') handleGrade('again');
        else if (e.key === '2') handleGrade('hard');
        else if (e.key === '3') handleGrade('good');
        else if (e.key === '4') handleGrade('easy');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (inSession) {
    const isComplete = sessionIndex >= sessionQueue.length;

    if (isComplete) {
      return (
        <div className="max-w-xl mx-auto px-5 sm:px-8 py-16">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center space-y-5">
            <CheckCircle2 className="w-10 h-10 text-[#059669] mx-auto" />
            <h1 className="font-display text-3xl font-semibold text-[#0F172A]">
              Hoàn thành phiên ôn tập
            </h1>
            <p className="text-sm text-[#475569] leading-relaxed">
              Bạn vừa ôn <span className="font-mono tabular-nums font-medium text-[#0F172A]">{sessionReviewed}</span>{' '}
              thẻ từ vựng. Lịch ôn tiếp theo đã được tự động tính toán theo thuật toán lặp lại ngắt quãng.
            </p>
            <div className="pt-3 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setInSession(false)}
                className="px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer"
              >
                Về danh sách bộ từ
              </button>
            </div>
          </div>
        </div>
      );
    }

    const card = activeCard!;
    const progress = cardProgress[card.id];

    return (
      <div className="max-w-2xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-6">
        {/* Session Bar */}
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              stopSpeaking();
              setInSession(false);
            }}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#475569] hover:text-[#0F172A] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Về bộ từ</span>
          </button>
          <span className="text-xs font-mono tabular-nums text-[#64748B]">
            Thẻ {Math.min(sessionIndex + 1, sessionQueue.length)} / {sessionQueue.length}
          </span>
        </div>

        <div className="h-1.5 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#1D4ED8] transition-all duration-200"
            style={{ width: `${Math.round((sessionIndex / sessionQueue.length) * 100)}%` }}
          />
        </div>

        {/* 3D Tactile Flashcard */}
        <div className="perspective-1000">
          <div
            className={`grid w-full transition-transform duration-500 preserve-3d ${
              isFlipped ? 'rotate-y-180' : ''
            }`}
          >
            {/* Front Face */}
            <div className="col-start-1 row-start-1 min-h-[380px] backface-hidden bg-white border border-[#E2E8F0] rounded-xl p-8 sm:p-10 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-[#64748B]">
                <span>
                  {DECK_LABEL[card.deck]} · {POS_LABEL[card.partOfSpeech]} · {card.band}
                </span>
                <button
                  type="button"
                  onClick={() => speakText(card.word, { rate: 0.9 })}
                  aria-label={`Phát âm ${card.word}`}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  <span>Nghe phát âm</span>
                </button>
              </div>

              <div className="text-center space-y-3 py-8">
                <h1 className="font-display text-4xl sm:text-5xl font-semibold text-[#0F172A] tracking-tight">
                  {card.word}
                </h1>
                <p className="font-mono text-sm text-[#64748B]">{card.phonetic}</p>
              </div>

              <button
                type="button"
                onClick={() => setIsFlipped(true)}
                className="w-full py-3 px-4 text-sm font-medium text-[#0F172A] bg-[#F8FAFC] border border-[#CBD5E1] rounded-lg hover:bg-[#EFF1F5] transition-colors cursor-pointer"
              >
                Lật thẻ xem nghĩa & mẹo thi
              </button>
            </div>

            {/* Back Face */}
            <div className="col-start-1 row-start-1 min-h-[380px] backface-hidden rotate-y-180 bg-white border border-[#E2E8F0] rounded-xl p-7 sm:p-9 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                <div>
                  <h2 className="font-display text-2xl font-semibold text-[#0F172A]">{card.word}</h2>
                  <p className="text-xs text-[#64748B]">
                    {POS_LABEL[card.partOfSpeech]} · {card.phonetic}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => speakText(`${card.word}. ${card.example}`, { rate: 0.94 })}
                  aria-label={`Nghe ${card.word} và câu ví dụ`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1D4ED8] bg-[#EFF6FF] rounded-lg hover:bg-[#DBEAFE] cursor-pointer"
                >
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Nghe ví dụ</span>
                </button>
              </div>

              <div className="space-y-4 py-1 text-sm">
                <div>
                  <p className="text-xs text-[#64748B] mb-1">Nghĩa tiếng Việt</p>
                  <p className="text-[#0F172A] leading-relaxed font-medium">{card.definition}</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B] mb-1">Cụm từ đi kèm (Collocation)</p>
                  <p className="font-mono text-xs text-[#1E3A8A] bg-[#EFF6FF] px-3 py-2 rounded-lg">
                    {card.collocation}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B] mb-1">Câu ví dụ trong doanh nghiệp</p>
                  <p className="text-[#334155] leading-relaxed italic">“{card.example}”</p>
                </div>
                <div>
                  <p className="text-xs text-[#64748B] mb-1">Mẹo thi TOEIC</p>
                  <p className="text-xs text-[#475569] leading-relaxed">{card.toeicTip}</p>
                </div>
                <p className="text-xs text-[#64748B]">
                  Từ đồng nghĩa: <span className="text-[#0F172A]">{card.synonyms.join(', ')}</span>
                </p>
              </div>

              <button
                type="button"
                onClick={() => setIsFlipped(false)}
                className="text-xs font-medium text-[#64748B] hover:text-[#0F172A] self-center pt-1 cursor-pointer"
              >
                Xem mặt trước
              </button>
            </div>
          </div>
        </div>

        {/* SM-2 Grading Bar */}
        {isFlipped ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {GRADE_OPTIONS.map((opt) => (
              <button
                key={opt.grade}
                type="button"
                onClick={() => handleGrade(opt.grade)}
                className={`py-3 px-3 rounded-lg border text-center transition-colors cursor-pointer ${opt.className}`}
              >
                <span className="block text-sm font-semibold">{opt.label}</span>
                <span className="block text-xs font-mono tabular-nums opacity-80 mt-0.5">
                  {previewIntervalLabel(progress, card.id, opt.grade, todayKey)} · [{opt.keyHint}]
                </span>
              </button>
            ))}
          </div>
        ) : (
          <p className="text-center text-xs text-[#64748B]">
            Nhấn Space hoặc bấm nút để lật thẻ, sau đó đánh giá mức độ nhớ (phím 1–4).
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-10">
      {/* Flashcard Studio Intro Split */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-8 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#1D4ED8] mb-2">
              {showAllBands
                ? `Toàn bộ kho từ 550–900 · ${counts.due} thẻ cần ôn hôm nay`
                : `${currentStage.label} (${currentStage.rangeLabel}) · Mức ${currentStage.recommendedBands.join(' · ')}`}
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F172A] leading-tight mb-3">
              {showAllBands
                ? 'Kho từ vựng TOEIC 550–900'
                : `Từ vựng chặng ${currentStage.rangeLabel}`}
            </h1>
            <p className="text-sm sm:text-base text-[#475569] leading-relaxed max-w-xl mb-5">
              {showAllBands
                ? 'Hiển thị đầy đủ từ nền tảng giao tiếp văn phòng đến từ vựng pháp lý – chiến lược band 850.'
                : 'Ưu tiên đúng nhóm từ vừa sức với chặng hiện tại để nhớ chắc và không bị ngợp trước từ khó.'}
            </p>
            <button
              type="button"
              onClick={() => {
                setShowAllBands((prev) => !prev);
                setFilter((prev) => (prev === 'stage' && !showAllBands ? 'all' : 'stage'));
              }}
              className="text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] underline underline-offset-2 mb-6 cursor-pointer"
            >
              {showAllBands
                ? `Chỉ hiện từ chặng ${currentStage.rangeLabel} (${stageCards.length} từ)`
                : `Mở rộng xem cả kho từ 550–900 (${VOCAB_CARDS.length} từ)`}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 border-t border-[#E2E8F0]">
            <div>
              <p className="text-xs text-[#64748B]">Cần ôn hôm nay</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
                {counts.due}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Đang học</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#0F172A]">
                {counts.learning}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#64748B]">Đã thuộc</p>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#059669]">
                {counts.mastered}
              </p>
            </div>
            <button
              type="button"
              disabled={counts.due === 0}
              onClick={() =>
                startSession(activePool.filter((c) => isCardDue(cardProgress[c.id], todayKey)))
              }
              className="ml-auto px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:bg-[#CBD5E1] disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap"
            >
              {counts.due > 0 ? `Học ${counts.due} thẻ cần ôn` : 'Đã ôn hết hôm nay'}
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 rounded-xl overflow-hidden border border-[#E2E8F0] bg-[#E2E8F0] min-h-[200px] lg:min-h-full">
          {!imageError ? (
            <img
              src={ATRIUM_IMAGE}
              alt="Sảnh kính văn phòng hiện đại gợi cảm giác tiếng Anh thương mại"
              referrerPolicy="no-referrer"
              onError={() => setImageError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-[#EFF6FF] to-[#E2E8F0]" />
          )}
        </div>
      </section>

      {/* Topic Decks */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#0F172A]">Bộ từ theo chủ đề</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {VOCAB_DECKS.map((deck) => {
            const deckCards = activePool.filter((c) => c.deck === deck.id);
            const deckDue = deckCards.filter((c) => isCardDue(cardProgress[c.id], todayKey)).length;
            const deckMastered = deckCards.filter(
              (c) => cardProgress[c.id]?.status === 'mastered',
            ).length;
            return (
              <div
                key={deck.id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#64748B] mb-1 tabular-nums">
                    {showAllBands ? deck.targetBand : currentStage.rangeLabel} · {deckCards.length} từ
                  </p>
                  <h3 className="text-base font-semibold text-[#0F172A]">{deck.title}</h3>
                  <p className="text-xs text-[#475569] leading-relaxed mt-1.5">
                    {deck.description}
                  </p>
                </div>
                <div className="pt-3 border-t border-[#F1F5F9] flex items-center justify-between">
                  <span className="text-xs font-mono tabular-nums text-[#64748B]">
                    {deckDue} cần ôn · {deckMastered} thuộc
                  </span>
                  <button
                    type="button"
                    onClick={() => startSession(deckCards)}
                    className="text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer whitespace-nowrap"
                  >
                    Luyện tập
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Filterable Word List */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-display text-2xl font-semibold text-[#0F172A]">Danh mục từ vựng</h2>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EFF1F5] rounded-lg">
            {(
              [
                ['stage', `Chặng ${currentStage.rangeLabel}`],
                ['due', 'Cần ôn'],
                ['all', 'Tất cả'],
                ['contracts', 'Hợp đồng'],
                ['finance', 'Tài chính'],
                ['operations', 'Vận hành'],
                ['strategy', 'Chiến lược'],
                ['mastered', 'Đã thuộc'],
              ] as [DeckFilter, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(key)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  filter === key
                    ? 'bg-white text-[#0F172A] shadow-sm'
                    : 'text-[#64748B] hover:text-[#0F172A]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {filteredCards.length === 0 ? (
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center space-y-2">
            <p className="text-sm font-medium text-[#0F172A]">
              {filter === 'due'
                ? 'Bạn đã hoàn thành toàn bộ thẻ cần ôn hôm nay.'
                : 'Chưa có từ vựng nào khớp với bộ lọc này.'}
            </p>
            <p className="text-xs text-[#64748B]">
              Chọn “Tất cả” hoặc một bộ từ ở trên để ôn luyện thêm.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B] bg-[#F8FAFC]">
                  <th className="py-3 px-5">Từ vựng</th>
                  <th className="py-3 px-4">Loại từ & Mức</th>
                  <th className="py-3 px-4">Nghĩa tiếng Việt</th>
                  <th className="py-3 px-4">Trạng thái</th>
                  <th className="py-3 px-5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F1F5F9] text-sm">
                {filteredCards.map((card) => {
                  const prog = cardProgress[card.id];
                  const statusLabel = prog
                    ? prog.status === 'mastered'
                      ? 'Đã thuộc'
                      : prog.status === 'review'
                        ? 'Đang ôn'
                        : 'Đang học'
                    : 'Mới';

                  return (
                    <tr key={card.id} className="hover:bg-[#F8FAFC] transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-[#0F172A] whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span>{card.word}</span>
                          <button
                            type="button"
                            onClick={() => speakText(card.word, { rate: 0.9 })}
                            aria-label={`Phát âm ${card.word}`}
                            className="text-[#94A3B8] hover:text-[#1D4ED8] cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#64748B] whitespace-nowrap">
                        {POS_LABEL[card.partOfSpeech]} · {card.band}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#475569] max-w-sm">
                        {card.definition}
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <span
                          className={
                            statusLabel === 'Đã thuộc'
                              ? 'text-[#059669] font-medium'
                              : statusLabel === 'Đang học'
                                ? 'text-[#B45309]'
                                : 'text-[#64748B]'
                          }
                        >
                          {statusLabel}
                        </span>
                      </td>
                      <td className="py-3.5 px-5 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => startSession([card])}
                          className="text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
                        >
                          Học
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
