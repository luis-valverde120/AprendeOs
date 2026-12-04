export const STORAGE_KEY = 'aprendeos-v2';
export const LEGACY_KEY = 'aprendeos-v1';
export const LIMITS = [5, 10, 20, 30, 45, 60];

export function normalizeSession(raw = {}) {
  const value = raw && typeof raw === 'object' ? raw : {};
  return {
    pin: /^\d{4}$/.test(value.pin || '') ? value.pin : '',
    limit: LIMITS.includes(value.limit) ? value.limit : 30,
    used: Number.isFinite(value.used) && value.used >= 0 ? value.used : 0,
    note: typeof value.note === 'string' ? value.note : '',
    done: Array.isArray(value.done) ? [...new Set(value.done.filter(x => typeof x === 'string'))] : [],
    focus: value.focus === true,
    wifi: value.wifi !== false,
    brightness: Number.isFinite(value.brightness) ? Math.max(45, Math.min(100, value.brightness)) : 100,
    reading: value.reading === 1 ? 1 : 0,
    quizScores: value.quizScores && typeof value.quizScores === 'object' ? value.quizScores : {},
  };
}

export function loadSession(storage) {
  for (const key of [STORAGE_KEY, LEGACY_KEY]) {
    try {
      const raw = storage.getItem(key);
      if (raw) return normalizeSession(JSON.parse(raw));
    } catch { /* Try the previous format when a record cannot be read. */ }
  }
  return normalizeSession();
}

export function advanceRobot(position, command) {
  if (command === 'right' && position % 4 < 3) return position + 1;
  if (command === 'down' && position + 4 < 12) return position + 4;
  return null;
}

export function formatDuration(seconds) {
  const remaining = Math.max(0, Math.floor(seconds));
  return `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
}

export function isRestricted(route, session) {
  const permitted = ['lock', 'settings', 'family', 'limit', 'shade', 'blocked'];
  return session.used >= session.limit * 60 && !permitted.includes(route);
}
