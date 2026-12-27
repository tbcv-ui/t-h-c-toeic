import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeStageProgressPct,
  evaluateStageReadiness,
  getRecommendedTestSets,
  getStageForTargetScore,
  isCardInLevel,
  STUDY_STAGES,
} from './roadmap';
import { DAILY_TEST_SETS, QUESTION_BY_ID, TOEIC_QUESTIONS } from '../data/questions';
import { VOCAB_CARDS } from '../data/vocabulary';
import type { TestAttempt } from '../types';

test('getStageForTargetScore maps learner milestones accurately', () => {
  assert.equal(getStageForTargetScore(550).id, 'stage_650');
  assert.equal(getStageForTargetScore(650).id, 'stage_650');
  assert.equal(getStageForTargetScore(700).id, 'stage_750');
  assert.equal(getStageForTargetScore(750).id, 'stage_750');
  assert.equal(getStageForTargetScore(850).id, 'stage_850');
});

test('isCardInLevel separates foundational 550-650 vocabulary from 850 terms', () => {
  const agreement = VOCAB_CARDS.find((c) => c.id === 'v_agreement')!;
  const rescind = VOCAB_CARDS.find((c) => c.id === 'v_rescind')!;
  assert.equal(isCardInLevel(agreement, '550-650'), true);
  assert.equal(isCardInLevel(agreement, '750-850'), false);
  assert.equal(isCardInLevel(rescind, '550-650'), false);
  assert.equal(isCardInLevel(rescind, '750-850'), true);
});

test('getRecommendedTestSets returns stage-matched sets for every stage', () => {
  assert.ok(getRecommendedTestSets(DAILY_TEST_SETS, '550-650').length >= 3);
  assert.ok(getRecommendedTestSets(DAILY_TEST_SETS, '650-750').length >= 2);
  assert.ok(getRecommendedTestSets(DAILY_TEST_SETS, '750-850').length >= 3);
});

test('computeStageProgressPct stays within bounded 0-100 range', () => {
  const stage = STUDY_STAGES[0]; // 550 -> 650 (baseline 500)
  assert.equal(computeStageProgressPct(null, stage), 0);
  assert.equal(computeStageProgressPct(400, stage), 5);
  assert.equal(computeStageProgressPct(575, stage), 50);
  assert.equal(computeStageProgressPct(700, stage), 100);
});

test('evaluateStageReadiness suggests advancing only after >=2 solid stage attempts', () => {
  const stage1 = STUDY_STAGES[0];
  const makeAttempt = (id: string, correctCount: number): TestAttempt => ({
    id,
    testId: 'foundation_balanced_01',
    testTitle: 'Khởi động 550 → 650',
    dateKey: '2026-12-27',
    totalQuestions: 10,
    correctCount,
    listeningCorrect: 4,
    listeningTotal: 4,
    readingCorrect: Math.max(0, correctCount - 4),
    readingTotal: 6,
    scaledListening: 415,
    scaledReading: 305,
    scaledTotal: 720,
    durationSeconds: 300,
    answers: {},
    createdAtIso: '2026-12-27T10:00:00.000Z',
  });

  assert.equal(evaluateStageReadiness([], DAILY_TEST_SETS, stage1).readyToAdvance, false);
  assert.equal(
    evaluateStageReadiness([makeAttempt('a1', 9)], DAILY_TEST_SETS, stage1).readyToAdvance,
    false,
  );
  const ready = evaluateStageReadiness(
    [makeAttempt('a1', 8), makeAttempt('a2', 8)],
    DAILY_TEST_SETS,
    stage1,
  );
  assert.equal(ready.readyToAdvance, true);
  assert.equal(ready.nextStage?.id, 'stage_750');
});

test('all test set questionIds and relatedWordIds resolve cleanly', () => {
  const vocabIds = new Set(VOCAB_CARDS.map((c) => c.id));
  for (const set of DAILY_TEST_SETS) {
    for (const qId of set.questionIds) {
      assert.ok(QUESTION_BY_ID.has(qId), `Missing questionId ${qId} in set ${set.id}`);
    }
  }
  for (const q of TOEIC_QUESTIONS) {
    for (const wId of q.relatedWordIds ?? []) {
      assert.ok(vocabIds.has(wId), `Missing relatedWordId ${wId} in question ${q.id}`);
    }
  }
});
