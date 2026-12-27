import { ArrowRight, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { DAILY_TEST_SETS, QUESTION_BY_ID } from '../data/questions';
import type { TestAttempt } from '../types';
import { formatDuration, formatShortDate } from '../utils/date';
import { getStageForTargetScore } from '../utils/roadmap';
import { computeOverallPartBreakdown } from '../utils/scoring';

const SET_QUESTION_IDS = new Map(DAILY_TEST_SETS.map((s) => [s.id, s.questionIds]));
const SET_LEVEL_LABEL = new Map(
  DAILY_TEST_SETS.map((s) => [s.id, s.level.replace('-', ' → ')]),
);

interface HistoryViewProps {
  attempts: TestAttempt[];
  targetScore: number;
  onInspectAttempt: (attempt: TestAttempt) => void;
  onDeleteAttempt: (attemptId: string) => void;
  onStartDailyTest: () => void;
}

export function HistoryView({
  attempts,
  targetScore,
  onInspectAttempt,
  onDeleteAttempt,
  onStartDailyTest,
}: HistoryViewProps) {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const currentStage = getStageForTargetScore(targetScore);

  const sorted = [...attempts].sort((a, b) => b.createdAtIso.localeCompare(a.createdAtIso));
  const chartData = [...sorted].reverse().slice(-12);
  const partBreakdown = computeOverallPartBreakdown(attempts, QUESTION_BY_ID, SET_QUESTION_IDS);

  // Build dynamic SVG coordinate system so low scores never clip below the axis
  const svgWidth = 720;
  const svgHeight = 220;
  const pad = { top: 20, right: 24, bottom: 32, left: 44 };
  const plotW = svgWidth - pad.left - pad.right;
  const plotH = svgHeight - pad.top - pad.bottom;
  const lowestScore = chartData.length > 0 ? Math.min(...chartData.map((a) => a.scaledTotal)) : 400;
  const minY = lowestScore < 420 ? 0 : 400;
  const maxY = 990;
  const yTicks = minY === 0 ? [0, 300, 600, 900] : [500, 650, 800, 950];
  const yScale = (score: number) =>
    pad.top + plotH - ((Math.max(minY, Math.min(maxY, score)) - minY) / (maxY - minY)) * plotH;
  const xScale = (idx: number) =>
    chartData.length <= 1
      ? pad.left + plotW / 2
      : pad.left + (idx / (chartData.length - 1)) * plotW;

  const polylinePoints = chartData
    .map((a, idx) => `${xScale(idx)},${yScale(a.scaledTotal)}`)
    .join(' ');
  const targetY = yScale(targetScore);

  if (attempts.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-5 sm:px-8 py-16">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-10 text-center space-y-4">
          <h1 className="font-display text-3xl font-semibold text-[#0F172A]">
            Chưa có lịch sử luyện đề
          </h1>
          <p className="text-sm text-[#475569] max-w-md mx-auto leading-relaxed">
            Hoàn thành đề luyện tập đầu tiên để theo dõi biểu đồ tiến bộ hướng tới {targetScore} điểm và xem độ chính xác theo từng Part TOEIC.
          </p>
          <div className="pt-2">
            <button
              type="button"
              onClick={onStartDailyTest}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors cursor-pointer"
            >
              <span>Bắt đầu đề hôm nay</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-8 py-8 sm:py-12 space-y-10">
      <div>
        <p className="text-xs font-medium text-[#1D4ED8] mb-2">
          {currentStage.label} · Mốc mục tiêu {currentStage.targetScore}
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#0F172A]">
          Lịch sử điểm & Phân tích kỹ năng
        </h1>
      </div>

      {/* Trajectory Chart + Part Breakdown */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-sans text-sm font-semibold text-[#0F172A]">
              Biểu đồ điểm ước tính
            </h2>
            <span className="text-xs font-mono text-[#64748B]">
              Đường nét đứt: mục tiêu {targetScore}
            </span>
          </div>

          <div className="w-full overflow-x-auto">
            <svg
              viewBox={`0 0 ${svgWidth} ${svgHeight}`}
              className="w-full h-auto min-w-[360px]"
              role="img"
              aria-label={`Biểu đồ tiến bộ qua ${chartData.length} lượt làm đề so với mục tiêu ${targetScore}`}
            >
              {yTicks.map((tick) => {
                const y = yScale(tick);
                return (
                  <g key={tick}>
                    <line
                      x1={pad.left}
                      x2={svgWidth - pad.right}
                      y1={y}
                      y2={y}
                      stroke="#E2E8F0"
                      strokeWidth="1"
                    />
                    <text
                      x={pad.left - 8}
                      y={y + 4}
                      textAnchor="end"
                      fontSize="11"
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#64748B"
                    >
                      {tick}
                    </text>
                  </g>
                );
              })}

              {/* Target line */}
              <line
                x1={pad.left}
                x2={svgWidth - pad.right}
                y1={targetY}
                y2={targetY}
                stroke="#1D4ED8"
                strokeWidth="1.5"
                strokeDasharray="5 5"
              />

              {/* Score polyline */}
              {chartData.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="2.2"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                  points={polylinePoints}
                />
              )}

              {/* Data points */}
              {chartData.map((a, idx) => {
                const cx = xScale(idx);
                const cy = yScale(a.scaledTotal);
                return (
                  <g key={a.id}>
                    <circle cx={cx} cy={cy} r="4.5" fill="#1D4ED8" stroke="#FFFFFF" strokeWidth="2" />
                    <text
                      x={cx}
                      y={svgHeight - 8}
                      textAnchor="middle"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                      fill="#64748B"
                    >
                      {formatShortDate(a.dateKey)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
          <h2 className="font-sans text-sm font-semibold text-[#0F172A]">Độ chính xác tích lũy theo Part</h2>
          <div className="space-y-4">
            {partBreakdown.map((item) => (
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

      {/* Attempt Log Table */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#0F172A]">Các lượt đã làm</h2>
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[680px]">
            <thead>
              <tr className="border-b border-[#E2E8F0] text-xs font-medium text-[#64748B] bg-[#F8FAFC]">
                <th className="py-3 px-5">Ngày</th>
                <th className="py-3 px-4">Bộ đề</th>
                <th className="py-3 px-4 text-right">Nghe</th>
                <th className="py-3 px-4 text-right">Đọc</th>
                <th className="py-3 px-4 text-right">Tổng ước tính</th>
                <th className="py-3 px-4 text-right">Chính xác</th>
                <th className="py-3 px-4 text-right">Thời gian</th>
                <th className="py-3 px-5 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F1F5F9] text-sm">
              {sorted.map((a) => {
                const pct =
                  a.totalQuestions > 0
                    ? Math.round((a.correctCount / a.totalQuestions) * 100)
                    : 0;
                const isConfirming = confirmDeleteId === a.id;

                return (
                  <tr key={a.id} className="hover:bg-[#F8FAFC] transition-colors">
                    <td className="py-3.5 px-5 text-xs font-mono text-[#64748B] whitespace-nowrap">
                      {formatShortDate(a.dateKey)}
                    </td>
                    <td className="py-3.5 px-4 font-medium text-[#0F172A]">
                      <span>{a.testTitle}</span>
                      {SET_LEVEL_LABEL.has(a.testId) && (
                        <span className="ml-2 text-xs font-mono text-[#64748B]">
                          {SET_LEVEL_LABEL.get(a.testId)}
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#334155]">
                      {a.scaledListening}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#334155]">
                      {a.scaledReading}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-semibold text-[#0F172A]">
                      {a.scaledTotal}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#475569]">
                      {pct}%
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#64748B]">
                      {formatDuration(a.durationSeconds)}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      {isConfirming ? (
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteAttempt(a.id);
                              setConfirmDeleteId(null);
                            }}
                            className="text-xs font-medium text-[#BE123C] cursor-pointer"
                          >
                            Xác nhận xóa
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="text-xs text-[#64748B] cursor-pointer"
                          >
                            Hủy
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onInspectAttempt(a)}
                            className="text-xs font-medium text-[#1D4ED8] hover:text-[#1E40AF] cursor-pointer"
                          >
                            Xem lại
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(a.id)}
                            aria-label={`Xóa lượt làm bài ngày ${formatShortDate(a.dateKey)}`}
                            className="text-[#94A3B8] hover:text-[#BE123C] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
