// On-device diagnostics, Arabic runtime error explainer, and code formatter

import { transform as sucraseTransform } from 'sucrase';

function buildLineOffsets(text) {
  const offsets = [0];
  let idx = -1;
  while ((idx = text.indexOf('\n', idx + 1)) !== -1) {
    offsets.push(idx + 1);
  }
  return offsets;
}

function lineAtOffset(offsets, target) {
  let lo = 0;
  let hi = offsets.length - 1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (offsets[mid] <= target) {
      lo = mid + 1;
    } else {
      hi = mid - 1;
    }
  }
  return hi + 1;
}

const DIAG_CACHE = new Map();
const MAX_DIAG_BUCKETS = 24;
const MAX_ENTRIES_PER_BUCKET = 8;

function getCachedDiag(key, code) {
  const bucket = DIAG_CACHE.get(key);
  if (!bucket) return null;
  const hit = bucket.get(code);
  return hit || null;
}

function setCachedDiag(key, code, result) {
  let bucket = DIAG_CACHE.get(key);
  if (!bucket) {
    if (DIAG_CACHE.size >= MAX_DIAG_BUCKETS) {
      const oldestKey = DIAG_CACHE.keys().next().value;
      DIAG_CACHE.delete(oldestKey);
    }
    bucket = new Map();
    DIAG_CACHE.set(key, bucket);
  }
  if (bucket.size >= MAX_ENTRIES_PER_BUCKET) {
    const oldestCode = bucket.keys().next().value;
    bucket.delete(oldestCode);
  }
  bucket.set(code, result);
}

function maskCommentsAndStringsPreserveLines(code, lang) {
  const out = [];
  let flushStart = 0;
  let i = 0;
  const n = code.length;
  const isPy = lang === 'python';
  const isCss = lang === 'css' || lang === 'scss';
  const isJsLike = ['js', 'jsx', 'ts', 'tsx'].includes(lang);

  const flushPlain = (endIdx) => {
    if (endIdx > flushStart) {
      out.push(code.slice(flushStart, endIdx));
    }
  };

  while (i < n) {
    const ch = code[i];
    const next = code[i + 1];

    // Block comments /* ... */
    if (!isPy && ch === '/' && next === '*') {
      flushPlain(i);
      out.push('  ');
      i += 2;
      while (i < n && !(code[i] === '*' && code[i + 1] === '/')) {
        out.push(code[i] === '\n' ? '\n' : ' ');
        i++;
      }
      if (i < n) {
        out.push('  ');
        i += 2;
      }
      flushStart = i;
      continue;
    }

    // Line comments (# in Python/PHP, // in C-like/JS/SCSS)
    if ((isPy && ch === '#') || (!isCss && ch === '/' && next === '/') || (lang === 'php' && ch === '#')) {
      flushPlain(i);
      const nl = code.indexOf('\n', i);
      const end = nl === -1 ? n : nl;
      if (end > i) out.push(' '.repeat(end - i));
      i = end;
      flushStart = i;
      continue;
    }

    // Python triple-quoted strings ("""...""" or '''...''')
    if (isPy && ((ch === '"' && code[i + 1] === '"' && code[i + 2] === '"') || (ch === "'" && code[i + 1] === "'" && code[i + 2] === "'"))) {
      flushPlain(i);
      const q = code.slice(i, i + 3);
      out.push('S  ');
      i += 3;
      while (i < n && code.slice(i, i + 3) !== q) {
        if (code[i] === '\\' && i + 1 < n) {
          out.push(code[i + 1] === '\n' ? ' \n' : '  ');
          i += 2;
        } else {
          out.push(code[i] === '\n' ? '\n' : ' ');
          i++;
        }
      }
      if (i < n) {
        out.push('   ');
        i += 3;
      }
      flushStart = i;
      continue;
    }

    // JS/TS template literals `...` (can span multiple lines)
    if (isJsLike && ch === '`') {
      flushPlain(i);
      out.push('S');
      i++;
      while (i < n && code[i] !== '`') {
        if (code[i] === '\\' && i + 1 < n) {
          out.push(code[i + 1] === '\n' ? ' \n' : '  ');
          i += 2;
        } else {
          out.push(code[i] === '\n' ? '\n' : ' ');
          i++;
        }
      }
      if (i < n) {
        out.push(' ');
        i++;
      }
      flushStart = i;
      continue;
    }

    // Single-line strings "..." or '...'
    if (ch === '"' || ch === "'") {
      const q = ch;
      let j = i + 1;
      let closed = false;
      while (j < n && code[j] !== '\n') {
        if (code[j] === '\\' && j + 1 < n && code[j + 1] !== '\n') {
          j += 2;
          continue;
        }
        if (code[j] === q) {
          closed = true;
          break;
        }
        j++;
      }
      if (closed) {
        flushPlain(i);
        out.push('S');
        if (j > i) out.push(' '.repeat(j - i));
        i = j + 1;
        flushStart = i;
        continue;
      }
      // Unclosed on this line: preserve quote so line diagnostic catches it
      i++;
      continue;
    }

    i++;
  }

  flushPlain(n);
  return out.join('');
}

export function diagnose(code, lang, locale = 'ar') {
  const d = [];
  if (typeof code !== 'string' || !code.trim()) return d;
  if (code.length > 1_200_000) return d;

  const cacheKey = `${lang}\0${locale}`;
  const cached = getCachedDiag(cacheKey, code);
  if (cached) return cached;

  const isEn = locale === 'en';
  const add = (line, why, fix, severity = 'error') => d.push({ line, why, fix, severity });

  if (lang === 'json') {
    try {
      JSON.parse(code);
    } catch (e) {
      const m = String(e.message);
      const posMatch = m.match(/position (\d+)/);
      let line = 1;
      if (posMatch) {
        const limit = Math.min(code.length, Number(posMatch[1]) || 0);
        for (let k = 0; k < limit; k++) {
          if (code[k] === '\n') line += 1;
        }
      }
      add(
        line,
        isEn ? `Invalid JSON syntax: ${m}` : `صيغة JSON غير صالحة: ${m}`,
        isEn
          ? 'Check commas, double quotes ("), and remove any trailing comma'
          : 'تأكد من الفواصل وعلامات التنصيص المزدوجة " وعدم وجود فاصلة أخيرة زائدة'
      );
    }
    setCachedDiag(cacheKey, code, d);
    return d;
  }

  if (lang === 'html') {
    const V = new Set('area base br col embed hr img input link meta source track wbr !doctype'.split(' '));
    const st = [];
    const cleaned = code
      .replace(/<!--[\s\S]*?-->/g, (m) => m.replace(/[^\n]/g, ' '))
      .replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (_, open, _tag, inner, close) =>
        `${open}${inner.replace(/[^\n]/g, ' ')}${close}`
      );
    const re = /<(\/?)([a-zA-Z!][\w-]*)[^>]*?>/g;
    const offsets = buildLineOffsets(cleaned);
    let m;
    while ((m = re.exec(cleaned))) {
      const t = m[2].toLowerCase();
      if (V.has(t) || m[0].endsWith('/>')) continue;
      const lineNum = lineAtOffset(offsets, m.index);
      if (!m[1]) st.push([t, lineNum]);
      else {
        const p = st.pop();
        if (!p || p[0] !== t) {
          add(
            lineNum,
            isEn
              ? `Closing tag </${t}> does not match ${p ? '<' + p[0] + '>' : 'any open tag'}`
              : `الوسم </${t}> لا يطابق ${p ? '<' + p[0] + '>' : 'أي وسم مفتوح'}`,
            isEn ? 'Close HTML tags in the same order they were opened' : 'أغلق الوسوم بنفس ترتيب فتحها'
          );
          if (p) st.push(p);
        }
      }
    }
    st.forEach(([t, l]) =>
      add(
        l,
        isEn ? `Unclosed tag <${t}>` : `الوسم <${t}> لم يُغلق`,
        isEn ? `Add </${t}> at the appropriate position` : `أضف </${t}> في المكان المناسب`
      )
    );
    setCachedDiag(cacheKey, code, d);
    return d;
  }

  if (lang === 'sql') {
    let inSingle = false;
    let parens = 0;
    const lines = code.split('\n');
    lines.forEach((ln, i) => {
      for (let idx = 0; idx < ln.length; idx++) {
        const ch = ln[idx];
        if (ch === '-' && ln[idx + 1] === '-' && !inSingle) break;
        if (ch === "'" && ln[idx - 1] !== '\\') inSingle = !inSingle;
        else if (!inSingle) {
          if (ch === '(') parens++;
          else if (ch === ')') {
            parens--;
            if (parens < 0) {
              add(
                i + 1,
                isEn ? "Closing ')' has no matching opening '('" : "قوس ')' لا يطابق قوس فتح",
                isEn ? 'Check parentheses in your SQL query' : 'راجع الأقواس في الاستعلام'
              );
              parens = 0;
            }
          }
        }
      }
    });
    if (inSingle) {
      add(
        lines.length,
        isEn ? 'Unclosed SQL single-quoted string literal' : 'نص SQL مفتوح ولم يُغلق بعلامة تنصيص مفردة',
        isEn ? "Close the string with '" : "أغلق النص بـ '"
      );
    }
    if (parens > 0) {
      add(
        lines.length,
        isEn ? 'Unclosed "(" parenthesis in SQL query' : 'يوجد قوس ( مفتوح ولم يُغلق في SQL',
        isEn ? 'Add a matching )' : 'أضف ) لإغلاق القوس'
      );
    }
    setCachedDiag(cacheKey, code, d);
    return d;
  }

  const BRACE_LANGS = new Set(['js', 'jsx', 'ts', 'tsx', 'css', 'scss', 'python', 'c', 'cpp', 'java', 'csharp', 'kotlin', 'swift', 'go', 'rust', 'php', 'dart', 'scala']);
  if (!BRACE_LANGS.has(lang)) {
    setCachedDiag(cacheKey, code, d);
    return d;
  }

  const masked = maskCommentsAndStringsPreserveLines(code, lang);
  const lines = code.split('\n');
  const maskedLines = masked.split('\n');
  const lineCount = maskedLines.length;
  const trimmedLines = new Array(lineCount);
  const nextTrimmed = new Array(lineCount);
  for (let i = 0; i < lineCount; i++) {
    trimmedLines[i] = maskedLines[i].trim();
  }
  let nextNonEmpty = '';
  for (let i = lineCount - 1; i >= 0; i--) {
    nextTrimmed[i] = nextNonEmpty;
    if (trimmedLines[i]) nextNonEmpty = trimmedLines[i];
  }

  const st = [];
  const pr = { ')': '(', ']': '[', '}': '{' };
  const isJsFamily = lang === 'js' || lang === 'jsx' || lang === 'ts' || lang === 'tsx';
  const checkUnclosedQuote = !isJsFamily && lang !== 'rust' && lang !== 'php';
  let prevNonEmptyIdx = -1;

  for (let i = 0; i < lineCount; i++) {
    const s = maskedLines[i];
    const ln = lines[i] || '';
    if (checkUnclosedQuote && (s.includes('"') || s.includes("'"))) {
      add(
        i + 1,
        isEn ? 'Unclosed string quote on this line' : 'نص (string) لم تُغلق علامة التنصيص الخاصة به',
        isEn ? 'Close the string with a matching quote' : 'أغلق النص بنفس علامة التنصيص التي بدأ بها'
      );
    }
    for (let k = 0; k < s.length; k++) {
      const ch = s[k];
      if (ch === '(' || ch === '[' || ch === '{') st.push([ch, i + 1]);
      else if (pr[ch]) {
        const p = st.pop();
        if (!p || p[0] !== pr[ch]) {
          add(
            i + 1,
            isEn ? `Bracket '${ch}' has no matching opening bracket` : `القوس '${ch}' لا يطابق قوس فتح`,
            isEn ? 'Check matching pairs of ( ) [ ] { }' : 'راجع أزواج الأقواس ( ) [ ] { }'
          );
        }
      }
    }

    const tr = trimmedLines[i];
    const nx = nextTrimmed[i];

    if (lang === 'python') {
      if (/^(def|if|elif|else|for|while|class|try|except|with)\b/.test(tr) && !tr.endsWith(':')) {
        add(i + 1, isEn ? 'Missing ":" at end of statement' : 'ينقص النقطتان : في نهاية السطر', isEn ? `Write ${tr}:` : `اكتب ${tr}:`);
      }
      if (/^print\s+[\w"']/.test(tr)) {
        add(i + 1, isEn ? 'print() requires parentheses in Python 3' : 'دالة print تحتاج أقواساً', isEn ? 'Use print( ... )' : 'اكتب print( ... )');
      }
      if (/^(if|while|elif)\b[^=]*[^=!<>]=[^=]/.test(tr)) {
        add(i + 1, isEn ? 'Used assignment "=" instead of comparison "=="' : 'استخدمت = (إسناد) بدل == (مقارنة)', isEn ? 'Replace = with ==' : 'استبدل = بـ ==');
      }
      if (prevNonEmptyIdx !== -1 && tr && trimmedLines[prevNonEmptyIdx].endsWith(':')) {
        const curIndent = ln.match(/^\s*/)[0].length;
        const prevIndent = (lines[prevNonEmptyIdx] || '').match(/^\s*/)[0].length;
        if (curIndent <= prevIndent) {
          add(
            i + 1,
            isEn ? 'Line after ":" must be indented' : 'السطر بعد النقطتين يجب أن يكون مُزاحاً للداخل',
            isEn ? 'Add 2 or 4 leading spaces' : 'أضف مسافتين أو أربع في بداية السطر'
          );
        }
      }
    } else if (lang === 'css') {
      const looksLikeNextDeclOrClose = !nx || nx.startsWith('}') || /^[\w-]+\s*:/.test(nx);
      if (/^[\w-]+\s*:\s*[^;{}]+$/.test(tr) && !nx.startsWith('{') && !/[,(]$/.test(tr) && looksLikeNextDeclOrClose) {
        add(i + 1, isEn ? 'Missing ";" at end of CSS property' : 'ينقص ; في نهاية الخاصية', isEn ? 'Add ; at the end of the line' : 'أضف ; في نهاية السطر');
      }
      if (/^[\w-]+\s+[^:{};]+;$/.test(tr)) {
        add(i + 1, isEn ? 'Missing ":" between property name and value' : 'ينقص النقطتان : بين اسم الخاصية وقيمتها', isEn ? 'Use property: value;' : 'اكتب الخاصية: القيمة;');
      }
    } else if (!isJsFamily) {
      if (/^(if|while)\s*\([^=!<>]*[^=!<>]=[^=][^)]*\)/.test(tr)) {
        add(i + 1, isEn ? 'Used assignment "=" inside condition instead of "=="' : 'استخدمت = (إسناد) داخل الشرط بدل == (مقارنة)', isEn ? 'Replace = with ==' : 'استبدل = بـ ==');
      }
      if (
        (lang === 'cpp' || lang === 'java') &&
        tr &&
        !/[;{}(,:+\-*/&|=?]$/.test(tr) &&
        !/^(#|\/\*|\*|if\b|for\b|while\b|else\b|\)|public|private|protected|class|using|import|package)/.test(tr) &&
        !nx.startsWith('{')
      ) {
        add(i + 1, isEn ? 'Missing ";" at end of statement' : 'ينقص ; في نهاية السطر', isEn ? 'Add ; at the end of the line' : 'أضف ; في نهاية الجملة');
      }
      if (lang === 'java' && /\bstring\s+\w+/.test(tr)) {
        add(i + 1, isEn ? 'Java String type must be capitalized' : 'اسم النوع string يجب أن يكون String بحرف كبير', isEn ? 'Use String' : 'اكتب String');
      }
      if (lang === 'java' && /\bsystem\.out/.test(tr)) {
        add(i + 1, isEn ? 'System must start with an uppercase S' : 'اسم System يجب أن يبدأ بحرف كبير', isEn ? 'Use System.out.println' : 'اكتب System.out.println');
      }
    }

    if (tr) prevNonEmptyIdx = i;
  }

  st.forEach(([c, l]) =>
    add(
      l,
      isEn ? `Unclosed bracket '${c}'` : `القوس '${c}' مفتوح ولم يُغلق`,
      isEn ? 'Add the matching closing bracket' : 'أضف قوس الإغلاق المناسب'
    )
  );
  if (lang === 'cpp' && /\bcout\b/.test(masked) && !/#include\s*<iostream>/.test(code)) {
    add(1, isEn ? 'Using cout without <iostream>' : 'تستخدم cout بدون تضمين المكتبة', isEn ? 'Add #include <iostream> at the top' : 'أضف #include <iostream> في أول الملف');
  }
  if (lang === 'java' && !/\bclass\s+\w+/.test(masked)) {
    add(1, isEn ? 'No class declaration found' : 'لا يوجد class', isEn ? 'Wrap Java code inside a class' : 'كل كود جافا يجب أن يكون داخل class');
  }
  if (isJsFamily && !d.length && code.length <= 350_000) {
    try {
      const transforms = lang === 'js' || lang === 'jsx' ? ['jsx'] : ['typescript', 'jsx'];
      sucraseTransform(code, { transforms });
    } catch (e) {
      const m = String(e?.message || e);
      const errLine = Number(e?.loc?.line) || 1;
      add(
        errLine,
        isEn
          ? m
          : /end of input|Unexpected token|Unterminated/i.test(m)
            ? 'خطأ في بناء الجملة (قوس أو فاصلة أو علامة تنصيص ناقصة أو زائدة)'
            : m,
        isEn ? 'Check syntax, brackets, and quotes near this line' : 'راجع السطر المحدد وتأكد من اكتمال الأقواس والنصوص'
      );
    }
  }
  setCachedDiag(cacheKey, code, d);
  return d;
}

export function explainRuntimeError(m, locale = 'ar') {
  const s = String(m || '');
  if (locale === 'en') {
    if (/NameError: name '(\w+)'/.test(s)) return `Name '${s.match(/NameError: name '(\w+)'/)[1]}' is not defined — check spelling or declare it first`;
    if (/ZeroDivisionError/.test(s)) return 'Division by zero error';
    if (/IndentationError/.test(s)) return 'Indentation error in code';
    if (/SyntaxError: /.test(s)) return `Syntax error: ${s.replace(/^SyntaxError:\s*/, '')}`;
    if (/TypeError: /.test(s)) return `Type error: ${s.replace(/^TypeError:\s*/, '')}`;
    if (/(\w+) is not defined/.test(s)) return `Variable or function '${s.match(/(\w+) is not defined/)[1]}' is not defined`;
    if (/null|undefined/.test(s)) return 'Attempted to access a property on null or undefined';
    return s;
  }
  if (/NameError: name '(\w+)'/.test(s)) return `الاسم ${s.match(/NameError: name '(\w+)'/)[1]} غير معرّف: تأكد من كتابته صحيحاً أو عرّفه قبل استخدامه`;
  if (/ZeroDivisionError/.test(s)) return 'قسمة على صفر';
  if (/IndentationError/.test(s)) return 'خطأ في الإزاحة (المسافات) داخل الكود';
  if (/SyntaxError: /.test(s)) return 'خطأ في بناء الجملة (قوس أو نقطتان أو علامة تنصيص ناقصة)';
  if (/TypeError: /.test(s)) return 'تعارض في الأنواع (مثلاً استدعاء قيمة ليست دالة أو جمع نص مع رقم)';
  if (/(\w+) is not defined/.test(s)) return `المتغير أو الدالة ${s.match(/(\w+) is not defined/)[1]} غير معرّفة`;
  if (/null|undefined/.test(s)) return 'محاولة قراءة خاصية من قيمة فارغة (null أو undefined)';
  return s;
}

export const arJs = (m) => explainRuntimeError(m, 'ar');

export function formatCode(code, lang, tabSize = 2) {
  const indentUnit = ' '.repeat(tabSize);
  if (lang === 'json') {
    try {
      return JSON.stringify(JSON.parse(code), null, tabSize);
    } catch {
      return code;
    }
  }
  if (lang === 'css') {
    const protectedItems = [];
    const safeCss = code
      .replace(/\r/g, '')
      .replace(/url\(\s*(?:(["'])[\s\S]*?\1|[^)]+)\s*\)|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/gi, (m) => {
        protectedItems.push(m);
        return `__CSS_TOK_${protectedItems.length - 1}__`;
      });
    const raw = safeCss
      .replace(/\s*\{\s*/g, ' {\n')
      .replace(/\s*;\s*/g, ';\n')
      .replace(/\s*\}\s*/g, '\n}\n\n')
      .replace(/__CSS_TOK_(\d+)__/g, (_, idx) => protectedItems[Number(idx)] ?? '');
    let depth = 0;
    return raw
      .split('\n')
      .map((l) => l.trim())
      .filter((l, idx, arr) => l || (arr[idx - 1] && arr[idx - 1] !== ''))
      .map((l) => {
        if (l.startsWith('}')) depth = Math.max(0, depth - 1);
        const res = l ? indentUnit.repeat(depth) + l : '';
        if (l.endsWith('{')) depth += 1;
        return res;
      })
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }
  if (lang === 'sql') {
    const KEYWORDS = /\b(select|distinct|from|where|and|or|not|in|like|is|null|insert|into|values|update|set|delete|create|table|if|exists|drop|alter|add|primary|key|foreign|references|inner|left|right|join|on|group|by|having|order|asc|desc|limit|offset|as|count|sum|avg|min|max|show|tables)\b/gi;
    return code
      .replace(/\r/g, '')
      .split('\n')
      .map((line) =>
        line
          .replace(/\t/g, indentUnit)
          .replace(/\s+$/, '')
          .replace(/'[^']*'|([^']+)/g, (m, nonStr) =>
            nonStr ? nonStr.replace(KEYWORDS, (kw) => kw.toUpperCase()) : m
          )
      )
      .join('\n')
      .trimEnd();
  }
  if (['html', 'xml', 'svg'].includes(lang)) {
    const voidTags = new Set('area base br col embed hr img input link meta param source track wbr !doctype'.split(' '));
    const tokens = code.replace(/\r/g, '').replace(/>\s+</g, '>\n<').split('\n');
    let depth = 0;
    return tokens
      .map((raw) => raw.trim())
      .filter(Boolean)
      .map((line) => {
        const isClosing = /^<\//.test(line);
        if (isClosing) depth = Math.max(0, depth - 1);
        const out = indentUnit.repeat(depth) + line;
        const openMatch = line.match(/^<([a-zA-Z][\w-]*)(?:\s|>|$)/);
        if (
          openMatch &&
          !voidTags.has(openMatch[1].toLowerCase()) &&
          !line.endsWith('/>') &&
          !new RegExp(`</${openMatch[1]}>\\s*$`, 'i').test(line)
        ) {
          depth += 1;
        }
        return out;
      })
      .join('\n');
  }
  if (['js', 'jsx', 'ts', 'tsx', 'php', 'c', 'cpp', 'csharp', 'java', 'kotlin', 'swift', 'go', 'rust', 'dart', 'scala'].includes(lang)) {
    let depth = 0;
    return code
      .replace(/\r/g, '')
      .split('\n')
      .map((raw) => {
        const t = raw.trim();
        if (!t) return '';
        if (/^[}\])]/.test(t)) depth = Math.max(0, depth - 1);
        const out = indentUnit.repeat(depth) + t;
        const opens = (t.match(/\{/g) || []).length;
        const closes = (t.match(/\}/g) || []).length;
        const net = opens - closes;
        if (/^[}\])]/.test(t)) depth = Math.max(0, depth + net + 1);
        else depth = Math.max(0, depth + net);
        return out;
      })
      .join('\n')
      .replace(/\n{3,}/g, '\n\n')
      .trimEnd();
  }
  return code
    .replace(/\r/g, '')
    .split('\n')
    .map((l) => l.replace(/\t/g, indentUnit).replace(/\s+$/, ''))
    .join('\n')
    .trimEnd();
}
