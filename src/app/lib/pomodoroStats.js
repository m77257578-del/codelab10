// Pomodoro Focus Timer & Daily Coding Stats Tracker

const STORAGE_CODING_STATS = 'codelab_daily_coding_stats_v1';

export function getTodayKey() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function createEmptyDayStats() {
  return {
    date: getTodayKey(),
    linesWritten: 0,
    charsTyped: 0,
    activeSeconds: 0,
    pomodorosCompleted: 0,
    filesTouched: [],
  };
}

export function loadTodayCodingStats() {
  const today = getTodayKey();
  const fallback = createEmptyDayStats();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = localStorage.getItem(STORAGE_CODING_STATS);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    if (!parsed || parsed.date !== today) return fallback;
    return {
      ...fallback,
      ...parsed,
      filesTouched: Array.isArray(parsed.filesTouched) ? parsed.filesTouched : [],
    };
  } catch {
    return fallback;
  }
}

export function saveTodayCodingStats(stats) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      STORAGE_CODING_STATS,
      JSON.stringify({ ...createEmptyDayStats(), ...stats, date: getTodayKey() })
    );
  } catch {}
}

export function formatCountdownMmSs(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function formatDurationHhMmSs(totalSeconds = 0) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) return `${h}h ${String(m).padStart(2, '0')}m`;
  return `${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
}
