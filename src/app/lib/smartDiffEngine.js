// Smart Diff Checker for Comparing User Code vs Reference Solution

export function computeSmartDiff(userCode = '', referenceCode = '', locale = 'ar') {
  const isEn = locale === 'en';
  const a = String(userCode || '').replace(/\r\n/g, '\n').split('\n');
  const b = String(referenceCode || '').replace(/\r\n/g, '\n').split('\n');

  const m = a.length;
  const n = b.length;
  // Standard DP LCS matrix (capped cleanly for large files)
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i].trim() === b[j].trim()) {
        dp[i][j] = 1 + dp[i + 1][j + 1];
      } else {
        dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
  }

  const lines = [];
  let i = 0;
  let j = 0;
  let matched = 0;
  let removed = 0;
  let added = 0;

  while (i < m && j < n) {
    if (a[i].trim() === b[j].trim()) {
      lines.push({ type: 'same', leftNum: i + 1, rightNum: j + 1, text: a[i] });
      matched++;
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ type: 'removed', leftNum: i + 1, rightNum: null, text: a[i] });
      removed++;
      i++;
    } else {
      lines.push({ type: 'added', leftNum: null, rightNum: j + 1, text: b[j] });
      added++;
      j++;
    }
  }
  while (i < m) {
    lines.push({ type: 'removed', leftNum: i + 1, rightNum: null, text: a[i] });
    removed++;
    i++;
  }
  while (j < n) {
    lines.push({ type: 'added', leftNum: null, rightNum: j + 1, text: b[j] });
    added++;
    j++;
  }

  const totalNonEmpty = Math.max(1, a.filter((x) => x.trim()).length + b.filter((x) => x.trim()).length - matched);
  const similarityPct = Math.min(100, Math.round((matched / totalNonEmpty) * 100));

  // Actionable concise suggestions
  const suggestions = [];
  const uTrim = String(userCode || '').trim();
  const rTrim = String(referenceCode || '').trim();
  const uLines = a.filter((x) => x.trim()).length;
  const rLines = b.filter((x) => x.trim()).length;

  if (!uTrim) {
    suggestions.push(isEn ? 'Your editor code is empty — write an attempt first to compare.' : 'كودك فارغ حالياً — اكتب محاولتك أولاً لتظهر الفروقات والنصائح.');
  } else if (similarityPct === 100) {
    suggestions.push(isEn ? 'Exact structural match with the reference solution!' : 'تطابق تام وممتاز مع الحل النموذجي!');
  } else {
    if (uLines > rLines + 2) {
      suggestions.push(
        isEn
          ? `Your solution uses ${uLines} lines while the reference uses ${rLines} lines — check the green lines to shorten repetitive logic.`
          : `حلك مكتوب في ${uLines} سطراً بينما الحل النموذجي في ${rLines} أسطر فقط — راجع الأسطر الخضراء لاختصار التكرار.`
      );
    }
    if (/\bvar\b/.test(uTrim) && !/\bvar\b/.test(rTrim)) {
      suggestions.push(isEn ? 'Prefer const/let over var for cleaner block scope.' : 'استخدم const أو let بدلاً من var لكتابة أنظف.');
    }
    if (/for\s*\(/.test(uTrim) && /\.(map|filter|reduce)\s*\(/.test(rTrim)) {
      suggestions.push(
        isEn
          ? 'The reference uses declarative array methods (.map/.filter/.reduce) for shorter code.'
          : 'الحل النموذجي يستخدم دوال المصفوفات (.map / .filter / .reduce) بدلاً من الحلقات الطويلة.'
      );
    }
    if (/if\s*\([\s\S]*\)\s*\{\s*return\s+true[\s\S]*else[\s\S]*return\s+false/i.test(uTrim)) {
      suggestions.push(
        isEn
          ? 'You can return the boolean condition directly instead of wrapping it in if/else true/false.'
          : 'يمكنك إرجاع الشرط مباشرة (return condition) بدلاً من if/else لإرجاع true أو false.'
      );
    }
    if (suggestions.length === 0) {
      suggestions.push(
        isEn
          ? `Review the ${added} highlighted additions and ${removed} removals to align structure and naming.`
          : `راجع الأسطر الملونة (${added} إضافات مقترحة و ${removed} اختلافات) لمطابقة البنية واختصار الخطوات.`
      );
    }
  }

  return {
    lines,
    stats: { matched, added, removed, similarityPct, userLines: uLines, refLines: rLines },
    suggestions,
  };
}
