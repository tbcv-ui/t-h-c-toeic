export type ToeicSection = 'listening' | 'reading';

export type ToeicPart = 2 | 3 | 4 | 5 | 6 | 7;

export type ToeicLevel = '550-650' | '650-750' | '750-850';

export type StudyStageId = 'stage_650' | 'stage_750' | 'stage_850';

export type VocabDeckId = 'contracts' | 'finance' | 'operations' | 'strategy';

export type VocabBand = '550+' | '650+' | '750+' | '800+' | '850+';

export interface ToeicQuestion {
  id: string;
  section: ToeicSection;
  part: ToeicPart;
  level: ToeicLevel;
  targetSkill: string;
  audioScript?: string;
  passageTitle?: string;
  passageMeta?: string;
  passage?: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
  relatedWordIds?: string[];
}

export interface DailyTestSet {
  id: string;
  title: string;
  subtitle: string;
  level: ToeicLevel;
  estimatedMinutes: number;
  questionIds: string[];
}

export interface VocabCard {
  id: string;
  deck: VocabDeckId;
  word: string;
  phonetic: string;
  partOfSpeech: 'verb' | 'noun' | 'adjective' | 'adverb';
  band: VocabBand;
  definition: string;
  collocation: string;
  example: string;
  synonyms: string[];
  toeicTip: string;
}

export type ReviewGrade = 'again' | 'hard' | 'good' | 'easy';

export type CardStatus = 'new' | 'learning' | 'review' | 'mastered';

export interface FlashcardProgress {
  cardId: string;
  repetitions: number;
  intervalDays: number;
  easeFactor: number;
  dueDate: string;
  status: CardStatus;
  lastGrade: ReviewGrade;
  lapses: number;
  totalReviews: number;
  updatedAt?: string;
}

export interface TestAttempt {
  id: string;
  testId: string;
  testTitle: string;
  dateKey: string;
  totalQuestions: number;
  correctCount: number;
  listeningCorrect: number;
  listeningTotal: number;
  readingCorrect: number;
  readingTotal: number;
  scaledListening: number;
  scaledReading: number;
  scaledTotal: number;
  durationSeconds: number;
  answers: Record<string, number>;
  createdAtIso: string;
}

export interface UserProfile {
  displayName: string;
  targetScore: number;
  dailyGoalQuestions: number;
  dailyGoalCards: number;
  streakDays: number;
  lastStudyDate?: string;
}

export type AppView = 'dashboard' | 'test' | 'results' | 'flashcards' | 'history';
