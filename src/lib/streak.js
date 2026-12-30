/**
 * IST-aligned heatmap and streak calculation helpers.
 * Reused across /api/profile/stats, /api/user/[id], and /api/friends/list.
 */

export function getISTDateStr(dateInput = new Date()) {
  return new Date(dateInput).toLocaleDateString("en-CA", {
    timeZone: "Asia/Kolkata",
  });
}

export function getPrevDateStr(dateStr) {
  const d = new Date(`${dateStr}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().split("T")[0];
}

/**
 * Builds a date -> attempt count map in IST.
 * @param {Array<{createdAt: Date|string}>} attempts
 * @returns {Record<string, number>}
 */
export function buildHeatmapMap(attempts = []) {
  const map = {};
  for (const a of attempts) {
    if (!a?.createdAt) continue;
    const key = getISTDateStr(a.createdAt);
    map[key] = (map[key] || 0) + 1;
  }
  return map;
}

/**
 * Computes consecutive-day streak ending today or yesterday in IST.
 * @param {Record<string, number>} heatmapMap
 * @param {Date|string} [now=new Date()]
 * @returns {number}
 */
export function computeCurrentStreak(heatmapMap = {}, now = new Date()) {
  const todayStr = getISTDateStr(now);
  let streak = 0;
  let checkDateStr = todayStr;

  if (heatmapMap[checkDateStr] > 0) {
    streak = 1;
    checkDateStr = getPrevDateStr(checkDateStr);
  } else {
    checkDateStr = getPrevDateStr(todayStr);
    if (heatmapMap[checkDateStr] > 0) {
      streak = 1;
      checkDateStr = getPrevDateStr(checkDateStr);
    }
  }

  while (streak > 0 && heatmapMap[checkDateStr] > 0) {
    streak += 1;
    checkDateStr = getPrevDateStr(checkDateStr);
  }

  return streak;
}

export function heatmapMapToSortedArray(heatmapMap = {}) {
  return Object.keys(heatmapMap)
    .map((date) => ({ date, count: heatmapMap[date] }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
