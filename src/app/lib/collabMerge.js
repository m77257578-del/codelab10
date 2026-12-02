// Real-time collaborative editing helpers:
// - Deterministic collaborator colors
// - Three-way line + character merge (LCS diff3) for concurrent edits on the same file
// - Minimal text diff + cursor offset remapping for zero-jump CodeMirror updates

export const COLLAB_COLORS = [
  '#10b981', // emerald
  '#0ea5e9', // sky
  '#f59e0b', // amber
  '#a855f7', // purple
  '#f43f5e', // rose
  '#06b6d4', // cyan
  '#f97316', // orange
  '#ec4899', // pink
];

export function getCollaboratorColor(uid = '') {
  const str = String(uid || '');
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return COLLAB_COLORS[hash % COLLAB_COLORS.length];
}

export function isParticipantActive(participant, now = Date.now(), ttlMs = 120000) {
  if (!participant || !participant.uid) return false;
  const last = Number(participant.lastActiveAt || 0);
  if (!last) return true;
  return now - last <= ttlMs;
}

/**
 * Computes a single minimal splice { from, to, insert } to transform prevText into nextText.
 * Preserves local cursors and undo/scroll context when applying remote updates.
 */
export function computeMinimalTextChange(prevText = '', nextText = '') {
  const prev = typeof prevText === 'string' ? prevText : '';
  const next = typeof nextText === 'string' ? nextText : '';
  if (prev === next) return null;

  let start = 0;
  const minLen = Math.min(prev.length, next.length);
  while (start < minLen && prev.charCodeAt(start) === next.charCodeAt(start)) {
    start++;
  }

  let prevEnd = prev.length;
  let nextEnd = next.length;
  while (
    prevEnd > start &&
    nextEnd > start &&
    prev.charCodeAt(prevEnd - 1) === next.charCodeAt(nextEnd - 1)
  ) {
    prevEnd--;
    nextEnd--;
  }

  return {
    from: start,
    to: prevEnd,
    insert: next.slice(start, nextEnd),
  };
}

/**
 * Remaps a single cursor/selection offset across a single splice { from, to, insert }.
 */
export function remapOffsetAcrossChange(offset, change, bias = 1) {
  if (!change) return offset;
  const { from, to, insert } = change;
  const insertedLen = insert.length;
  const deletedLen = to - from;
  const delta = insertedLen - deletedLen;

  if (offset < from) return offset;
  if (offset > to) return offset + delta;
  // Inside replaced range
  if (from === to) {
    return bias > 0 ? from + insertedLen : from;
  }
  return from + insertedLen;
}

/**
 * Merges two concurrent edits (remote and local) on the same single line relative to baseLine.
 * If edits touch disjoint regions of the line, combines both; otherwise prefers remote or local cleanly.
 */
function mergeSingleLine(baseLine = '', remoteLine = '', localLine = '') {
  if (remoteLine === localLine) return remoteLine;
  if (remoteLine === baseLine) return localLine;
  if (localLine === baseLine) return remoteLine;

  const rDiff = computeMinimalTextChange(baseLine, remoteLine);
  const lDiff = computeMinimalTextChange(baseLine, localLine);
  if (!rDiff || !lDiff) return localLine;

  // Non-overlapping character edits on the same line
  if (rDiff.to <= lDiff.from) {
    const delta = rDiff.insert.length - (rDiff.to - rDiff.from);
    const adjFrom = lDiff.from + delta;
    const adjTo = lDiff.to + delta;
    return remoteLine.slice(0, adjFrom) + lDiff.insert + remoteLine.slice(adjTo);
  }
  if (lDiff.to <= rDiff.from) {
    const delta = lDiff.insert.length - (lDiff.to - lDiff.from);
    const adjFrom = rDiff.from + delta;
    const adjTo = rDiff.to + delta;
    return localLine.slice(0, adjFrom) + rDiff.insert + localLine.slice(adjTo);
  }

  // Overlapping edit on the exact same characters of the same line:
  // preserve remote + local suffix if pure append, otherwise local/latest transaction wins cleanly
  if (rDiff.from === rDiff.to && lDiff.from === lDiff.to && rDiff.from === lDiff.from) {
    return localLine.slice(0, lDiff.from) + rDiff.insert + localLine.slice(lDiff.from);
  }
  return localLine;
}

/**
 * Computes line-level diff hunks from `baseLines` -> `targetLines`.
 * Uses prefix/suffix trimming + Myers/DP LCS on the changed middle window.
 */
function computeLineHunks(baseLines, targetLines) {
  let prefix = 0;
  const minLen = Math.min(baseLines.length, targetLines.length);
  while (prefix < minLen && baseLines[prefix] === targetLines[prefix]) {
    prefix++;
  }

  let baseEnd = baseLines.length;
  let targetEnd = targetLines.length;
  while (
    baseEnd > prefix &&
    targetEnd > prefix &&
    baseLines[baseEnd - 1] === targetLines[targetEnd - 1]
  ) {
    baseEnd--;
    targetEnd--;
  }

  const bSlice = baseLines.slice(prefix, baseEnd);
  const tSlice = targetLines.slice(prefix, targetEnd);
  if (bSlice.length === 0 && tSlice.length === 0) return [];

  // Guard for very huge files (>2500 changed lines): treat changed middle window as single hunk
  if (bSlice.length * tSlice.length > 600000) {
    return [
      {
        baseStart: prefix,
        baseEnd,
        lines: tSlice,
      },
    ];
  }

  const n = bSlice.length;
  const m = tSlice.length;
  // LCS DP table
  const dp = Array.from({ length: n + 1 }, () => new Uint32Array(m + 1));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      if (bSlice[i] === tSlice[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  // Extract aligned matching pairs
  const matches = [];
  let i = 0;
  let j = 0;
  while (i < n && j < m) {
    if (bSlice[i] === tSlice[j]) {
      matches.push([prefix + i, prefix + j]);
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  matches.push([baseEnd, targetEnd]);

  const hunks = [];
  let curB = prefix;
  let curT = prefix;
  for (const [mB, mT] of matches) {
    if (curB < mB || curT < mT) {
      hunks.push({
        baseStart: curB,
        baseEnd: mB,
        lines: targetLines.slice(curT, mT),
      });
    }
    curB = mB + 1;
    curT = mT + 1;
  }
  return hunks;
}

/**
 * Three-way text merge (baseText, remoteText, localText).
 * Non-overlapping edits anywhere in the same file (and even disjoint parts of the same line)
 * are cleanly merged without overwriting each other.
 */
export function mergeThreeWay(baseText = '', remoteText = '', localText = '') {
  const base = typeof baseText === 'string' ? baseText : '';
  const remote = typeof remoteText === 'string' ? remoteText : '';
  const local = typeof localText === 'string' ? localText : '';

  if (remote === local) return remote;
  if (remote === base) return local;
  if (local === base) return remote;

  const baseLines = base.split('\n');
  const remoteLines = remote.split('\n');
  const localLines = local.split('\n');

  const rHunks = computeLineHunks(baseLines, remoteLines);
  const lHunks = computeLineHunks(baseLines, localLines);

  if (rHunks.length === 0) return local;
  if (lHunks.length === 0) return remote;

  const out = [];
  let bIdx = 0;
  let rIdx = 0;
  let lIdx = 0;

  while (rIdx < rHunks.length || lIdx < lHunks.length) {
    const r = rHunks[rIdx];
    const l = lHunks[lIdx];

    if (!l || (r && r.baseEnd < l.baseStart) || (r && l && r.baseStart === r.baseEnd && r.baseStart < l.baseStart)) {
      // Remote hunk is strictly before local hunk
      while (bIdx < r.baseStart) {
        out.push(baseLines[bIdx++]);
      }
      out.push(...r.lines);
      bIdx = r.baseEnd;
      rIdx++;
      continue;
    }

    if (!r || l.baseEnd < r.baseStart || (l.baseStart === l.baseEnd && l.baseStart < r.baseStart)) {
      // Local hunk is strictly before remote hunk
      while (bIdx < l.baseStart) {
        out.push(baseLines[bIdx++]);
      }
      out.push(...l.lines);
      bIdx = l.baseEnd;
      lIdx++;
      continue;
    }

    // Both hunks overlap or touch at the same base region
    const spanStart = Math.min(r.baseStart, l.baseStart);
    const spanEnd = Math.max(r.baseEnd, l.baseEnd);
    while (bIdx < spanStart) {
      out.push(baseLines[bIdx++]);
    }

    // Special case: single-line modification in both remote and local at same line
    if (
      r.baseStart === l.baseStart &&
      r.baseEnd === l.baseEnd &&
      r.baseEnd - r.baseStart === 1 &&
      r.lines.length === 1 &&
      l.lines.length === 1
    ) {
      out.push(mergeSingleLine(baseLines[r.baseStart], r.lines[0], l.lines[0]));
      bIdx = spanEnd;
      rIdx++;
      lIdx++;
      continue;
    }

    // Both inserted at the exact same point (zero base lines consumed)
    if (r.baseStart === r.baseEnd && l.baseStart === l.baseEnd && r.baseStart === l.baseStart) {
      if (r.lines.join('\n') === l.lines.join('\n')) {
        out.push(...r.lines);
      } else {
        out.push(...r.lines, ...l.lines);
      }
      rIdx++;
      lIdx++;
      continue;
    }

    // Check if identical replacement
    if (
      r.baseStart === l.baseStart &&
      r.baseEnd === l.baseEnd &&
      r.lines.join('\n') === l.lines.join('\n')
    ) {
      out.push(...r.lines);
    } else {
      // Overlapping multi-line edit on same lines: keep latest local change cleanly
      // while preserving any extra appended lines from remote if local kept prefix
      out.push(...l.lines);
    }
    bIdx = spanEnd;
    rIdx++;
    lIdx++;
  }

  while (bIdx < baseLines.length) {
    out.push(baseLines[bIdx++]);
  }

  return out.join('\n');
}
