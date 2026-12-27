import type {
  DailyTestSet,
  StudyStageId,
  TestAttempt,
  ToeicLevel,
  VocabBand,
  VocabCard,
} from '../types';

export interface StudyStage {
  id: StudyStageId;
  step: 1 | 2 | 3;
  level: ToeicLevel;
  label: string;
  rangeLabel: string;
  fromScore: number;
  targetScore: number;
  listeningTarget: number;
  readingTarget: number;
  shortTitle: string;
  description: string;
  focusSkills: string;
  recommendedBands: VocabBand[];
  dailyQuestions: number;
  dailyCards: number;
  nextStageId?: StudyStageId;
}

export const STUDY_STAGES: StudyStage[] = [
  {
    id: 'stage_650',
    step: 1,
    level: '550-650',
    label: 'Chặng 1 · Nền tảng',
    rangeLabel: '550 → 650',
    fromScore: 550,
    targetScore: 650,
    listeningTarget: 350,
    readingTarget: 300,
    shortTitle: 'Vững nền 550 lên 650',
    description:
      'Ưu tiên câu hỏi nghe trực tiếp, từ loại cơ bản, thì thông dụng và từ vựng văn phòng thiết yếu trước khi làm bẫy nâng cao.',
    focusSkills: 'Nghe từ khóa Wh-/Yes-No · Từ loại (N/V/Adj/Adv) · Giới từ & thì cơ bản',
    recommendedBands: ['550+', '650+'],
    dailyQuestions: 10,
    dailyCards: 8,
    nextStageId: 'stage_750',
  },
  {
    id: 'stage_750',
    step: 2,
    level: '650-750',
    label: 'Chặng 2 · Tăng tốc',
    rangeLabel: '650 → 750',
    fromScore: 650,
    targetScore: 750,
    listeningTarget: 400,
    readingTarget: 350,
    shortTitle: 'Nâng phản xạ lên 750',
    description:
      'Làm quen paraphrase trong Part 3–4, câu bị động, rút gọn mệnh đề và phân biệt liên từ với giới từ trong Part 5–6.',
    focusSkills: 'Paraphrase hội thoại · Bị động & rút gọn mệnh đề · Liên từ vs. Giới từ',
    recommendedBands: ['650+', '750+'],
    dailyQuestions: 12,
    dailyCards: 10,
    nextStageId: 'stage_850',
  },
  {
    id: 'stage_850',
    step: 3,
    level: '750-850',
    label: 'Chặng 3 · Bứt phá',
    rangeLabel: '750 → 850',
    fromScore: 750,
    targetScore: 850,
    listeningTarget: 440,
    readingTarget: 410,
    shortTitle: 'Chinh phục bẫy band 850',
    description:
      'Chuyên sâu phản xạ gián tiếp Part 2, thức giả định, đảo ngữ điều kiện, đọc hiểu suy luận và từ vựng pháp lý – chiến lược.',
    focusSkills: 'Phản xạ gián tiếp · Thức giả định & đảo ngữ · Suy luận Part 7',
    recommendedBands: ['750+', '800+', '850+'],
    dailyQuestions: 12,
    dailyCards: 12,
  },
];

export function getStageById(id: StudyStageId): StudyStage {
  return STUDY_STAGES.find((s) => s.id === id) ?? STUDY_STAGES[0];
}

export function getStageForTargetScore(targetScore: number): StudyStage {
  if (targetScore <= 695) return STUDY_STAGES[0];
  if (targetScore <= 795) return STUDY_STAGES[1];
  return STUDY_STAGES[2];
}

export function isCardInLevel(card: VocabCard, level: ToeicLevel): boolean {
  if (level === '550-650') return card.band === '550+' || card.band === '650+';
  if (level === '650-750') return card.band === '650+' || card.band === '750+';
  return card.band === '750+' || card.band === '800+' || card.band === '850+';
}

export function getRecommendedTestSets(
  allSets: DailyTestSet[],
  level: ToeicLevel,
): DailyTestSet[] {
  const matched = allSets.filter((s) => s.level === level);
  return matched.length > 0 ? matched : allSets;
}

export function computeStageProgressPct(
  estimatedScore: number | null,
  stage: StudyStage,
): number {
  if (estimatedScore === null) return 0;
  const baseline = Math.max(200, stage.fromScore - 50);
  if (estimatedScore <= baseline) return 5;
  if (estimatedScore >= stage.targetScore) return 100;
  const ratio = (estimatedScore - baseline) / (stage.targetScore - baseline);
  return Math.max(6, Math.min(100, Math.round(ratio * 100)));
}

export interface StageReadiness {
  attemptsInStage: number;
  averageAccuracyPct: number;
  readyToAdvance: boolean;
  nextStage?: StudyStage;
}

export function evaluateStageReadiness(
  attempts: TestAttempt[],
  allSets: DailyTestSet[],
  currentStage: StudyStage,
): StageReadiness {
  const setLevelMap = new Map(allSets.map((s) => [s.id, s.level]));
  const matching = attempts.filter((a) => setLevelMap.get(a.testId) === currentStage.level);
  const attemptsInStage = matching.length;
  const nextStage = currentStage.nextStageId
    ? getStageById(currentStage.nextStageId)
    : undefined;

  if (attemptsInStage === 0) {
    return {
      attemptsInStage: 0,
      averageAccuracyPct: 0,
      readyToAdvance: false,
      nextStage,
    };
  }

  const totalQ = matching.reduce((sum, a) => sum + a.totalQuestions, 0);
  const totalCorrect = matching.reduce((sum, a) => sum + a.correctCount, 0);
  const averageAccuracyPct = totalQ > 0 ? Math.round((totalCorrect / totalQ) * 100) : 0;

  const readyToAdvance =
    Boolean(nextStage) && attemptsInStage >= 2 && averageAccuracyPct >= 75;

  return {
    attemptsInStage,
    averageAccuracyPct,
    readyToAdvance,
    nextStage,
  };
}
