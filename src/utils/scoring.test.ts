import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeRollingEstimate,
  estimateSectionScaledScore,
  scoreAttempt,
} from './scoring';
import type { TestAttempt, ToeicQuestion } from '../types';

const sampleQuestions: ToeicQuestion[] = [
  {
    id: 'l1',
    section: 'listening',
    part: 2,
    level: '750-850',
    targetSkill: 'Indirect',
    prompt: 'P2',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 1,
    explanation: 'exp',
  },
  {
    id: 'l2',
    section: 'listening',
    part: 3,
    level: '750-850',
    targetSkill: 'Inference',
    prompt: 'P3',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 0,
    explanation: 'exp',
  },
  {
    id: 'r1',
    section: 'reading',
    part: 5,
    level: '750-850',
    targetSkill: 'Subjunctive',
    prompt: 'P5',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 2,
    explanation: 'exp',
  },
  {
    id: 'r2',
    section: 'reading',
    part: 7,
    level: '750-850',
    targetSkill: 'Detail',
    prompt: 'P7',
    options: ['A', 'B', 'C', 'D'],
    correctIndex: 3,
    explanation: 'exp',
  },
];

test('estimateSectionScaledScore clamps to valid 5-495 multiples of 5', () => {
  assert.equal(estimateSectionScaledScore(0, 10), 5);
  assert.equal(estimateSectionScaledScore(10, 10), 495);
  assert.equal(estimateSectionScaledScore(8, 10) % 5, 0);
  assert.ok(estimateSectionScaledScore(9, 10) > estimateSectionScaledScore(6, 10));
});

test('scoreAttempt calculates accurate section and part breakdown', () => {
  const result = scoreAttempt(sampleQuestions, {
    l1: 1, // correct
    l2: 2, // wrong
    r1: 2, // correct
    r2: 3, // correct
  });
  assert.equal(result.totalQuestions, 4);
  assert.equal(result.correctCount, 3);
  assert.equal(result.listeningCorrect, 1);
  assert.equal(result.listeningTotal, 2);
  assert.equal(result.readingCorrect, 2);
  assert.equal(result.readingTotal, 2);
  assert.ok(result.scaledReading > result.scaledListening);
  assert.equal(result.partBreakdown.length, 4);
});

test('computeRollingEstimate handles empty history and deltas', () => {
  assert.equal(computeRollingEstimate([]).estimatedTotal, null);

  const attempts: TestAttempt[] = [
    {
      id: 'a1',
      testId: 't1',
      testTitle: 'Test 1',
      dateKey: '2026-12-26',
      totalQuestions: 10,
      correctCount: 7,
      listeningCorrect: 4,
      listeningTotal: 5,
      readingCorrect: 3,
      readingTotal: 5,
      scaledListening: 415,
      scaledReading: 305,
      scaledTotal: 720,
      durationSeconds: 300,
      answers: {},
      createdAtIso: '2026-12-26T10:00:00.000Z',
    },
    {
      id: 'a2',
      testId: 't1',
      testTitle: 'Test 2',
      dateKey: '2026-12-27',
      totalQuestions: 10,
      correctCount: 9,
      listeningCorrect: 5,
      listeningTotal: 5,
      readingCorrect: 4,
      readingTotal: 5,
      scaledListening: 495,
      scaledReading: 415,
      scaledTotal: 910,
      durationSeconds: 280,
      answers: {},
      createdAtIso: '2026-12-27T10:00:00.000Z',
    },
  ];

  const est = computeRollingEstimate(attempts);
  assert.equal(est.deltaFromLast, 190);
  assert.equal(est.estimatedListening, 455);
  assert.equal(est.estimatedReading, 360);
  assert.equal(est.estimatedTotal, 815);
});
