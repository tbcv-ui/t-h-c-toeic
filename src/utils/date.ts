export function toDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDays(dateKey: string, days: number): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  date.setDate(date.getDate() + Math.round(days));
  return toDateKey(date);
}

export function daysBetween(startKey: string, endKey: string): number {
  const [sy, sm, sd] = startKey.split('-').map(Number);
  const [ey, em, ed] = endKey.split('-').map(Number);
  const start = new Date(sy, sm - 1, sd).getTime();
  const end = new Date(ey, em - 1, ed).getTime();
  return Math.round((end - start) / 86400000);
}

export function formatShortDate(dateKey: string): string {
  const [y, m, d] = dateKey.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('vi-VN', { day: 'numeric', month: 'short' });
}

export function formatDuration(seconds: number): string {
  const clamped = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function getRecentDateKeys(days: number, todayKey: string = toDateKey()): string[] {
  const result: string[] = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    result.push(addDays(todayKey, -i));
  }
  return result;
}

export function calculateUpdatedStreak(
  currentStreak: number,
  lastStudyDate: string | undefined,
  todayKey: string,
): number {
  if (!lastStudyDate) {
    return 1;
  }
  const diff = daysBetween(lastStudyDate, todayKey);
  if (diff <= 0) {
    return Math.max(1, currentStreak);
  }
  if (diff === 1) {
    return Math.max(0, currentStreak) + 1;
  }
  return 1;
}
