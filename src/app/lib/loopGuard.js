// Lexical-aware infinite loop guard instrumenter for in-browser JavaScript/TypeScript execution.
// Injects low-overhead time + iteration guards into while, for, and do-while loops so accidental
// infinite loops throw a catchable RangeError instead of freezing the browser tab.

const VALUE_PREV_WORDS = new Set([
  'return',
  'throw',
  'case',
  'in',
  'of',
  'else',
  'do',
  'typeof',
  'void',
  'delete',
  'await',
  'yield',
  'new',
]);

function isIdentStart(ch) {
  return (ch >= 'a' && ch <= 'z') || (ch >= 'A' && ch <= 'Z') || ch === '_' || ch === '$';
}

function isIdentPart(ch) {
  return isIdentStart(ch) || (ch >= '0' && ch <= '9');
}

function skipWhitespaceAndComments(src, idx) {
  let i = idx;
  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i += 1;
    } else if (ch === '/' && src[i + 1] === '/') {
      i += 2;
      while (i < src.length && src[i] !== '\n') i += 1;
    } else if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i += 1;
      i += 2;
    } else {
      break;
    }
  }
  return i;
}

function skipString(src, idx, quote) {
  let i = idx + 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === quote) return i + 1;
    i += 1;
  }
  return src.length;
}

function skipRegex(src, idx) {
  let i = idx + 1;
  let inClass = false;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === '[') {
      inClass = true;
    } else if (ch === ']') {
      inClass = false;
    } else if (ch === '/' && !inClass) {
      i += 1;
      while (i < src.length && isIdentStart(src[i])) i += 1;
      return i;
    } else if (ch === '\n' || ch === '\r') {
      return idx + 1;
    }
    i += 1;
  }
  return src.length;
}

function skipTemplateLiteral(src, idx) {
  let i = idx + 1;
  while (i < src.length) {
    const ch = src[i];
    if (ch === '\\') {
      i += 2;
      continue;
    }
    if (ch === '`') return i + 1;
    if (ch === '$' && src[i + 1] === '{') {
      i += 2;
      let depth = 1;
      while (i < src.length && depth > 0) {
        const c = src[i];
        if (c === '\'' || c === '"') {
          i = skipString(src, i, c);
        } else if (c === '`') {
          i = skipTemplateLiteral(src, i);
        } else if (c === '/' && src[i + 1] === '/') {
          i += 2;
          while (i < src.length && src[i] !== '\n') i += 1;
        } else if (c === '/' && src[i + 1] === '*') {
          i += 2;
          while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i += 1;
          i += 2;
        } else {
          if (c === '{') depth += 1;
          else if (c === '}') depth -= 1;
          i += 1;
        }
      }
      continue;
    }
    i += 1;
  }
  return src.length;
}

function skipBalancedParens(src, openIdx) {
  let i = openIdx + 1;
  let depth = 1;
  let expectRegex = true;

  while (i < src.length && depth > 0) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i += 1;
      continue;
    }
    if (ch === '/' && src[i + 1] === '/') {
      i += 2;
      while (i < src.length && src[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i += 1;
      i += 2;
      continue;
    }
    if (ch === '\'' || ch === '"') {
      i = skipString(src, i, ch);
      expectRegex = false;
      continue;
    }
    if (ch === '`') {
      i = skipTemplateLiteral(src, i);
      expectRegex = false;
      continue;
    }
    if (ch === '/' && expectRegex) {
      i = skipRegex(src, i);
      expectRegex = false;
      continue;
    }
    if (isIdentStart(ch)) {
      const start = i;
      i += 1;
      while (i < src.length && isIdentPart(src[i])) i += 1;
      const word = src.slice(start, i);
      expectRegex = VALUE_PREV_WORDS.has(word);
      continue;
    }
    if (ch === '(') {
      depth += 1;
      expectRegex = true;
    } else if (ch === ')') {
      depth -= 1;
      expectRegex = false;
    } else if ('[{,;:=!&|?~^+-*%<>'.includes(ch)) {
      expectRegex = true;
    } else {
      expectRegex = false;
    }
    i += 1;
  }
  return depth === 0 ? i : -1;
}

function findMatchingBrace(src, openIdx) {
  let i = openIdx + 1;
  let depth = 1;
  let expectRegex = true;

  while (i < src.length && depth > 0) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
      i += 1;
      continue;
    }
    if (ch === '/' && src[i + 1] === '/') {
      i += 2;
      while (i < src.length && src[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i += 1;
      i += 2;
      continue;
    }
    if (ch === '\'' || ch === '"') {
      i = skipString(src, i, ch);
      expectRegex = false;
      continue;
    }
    if (ch === '`') {
      i = skipTemplateLiteral(src, i);
      expectRegex = false;
      continue;
    }
    if (ch === '/' && expectRegex) {
      i = skipRegex(src, i);
      expectRegex = false;
      continue;
    }
    if (isIdentStart(ch)) {
      const start = i;
      i += 1;
      while (i < src.length && isIdentPart(src[i])) i += 1;
      const word = src.slice(start, i);
      expectRegex = VALUE_PREV_WORDS.has(word);
      continue;
    }
    if (ch === '{') {
      depth += 1;
      expectRegex = true;
    } else if (ch === '}') {
      depth -= 1;
      expectRegex = false;
    } else if ('([,;:=!&|?~^+-*%<>'.includes(ch)) {
      expectRegex = true;
    } else {
      expectRegex = false;
    }
    i += 1;
  }
  return depth === 0 ? i : -1;
}

function findSingleStatementEnd(src, startIdx) {
  let i = startIdx;
  let parenDepth = 0;
  let bracketDepth = 0;
  let braceDepth = 0;
  let expectRegex = true;

  while (i < src.length) {
    const ch = src[i];
    if (ch === ' ' || ch === '\t') {
      i += 1;
      continue;
    }
    if (ch === '\n' || ch === '\r') {
      i += 1;
      continue;
    }
    if (ch === '/' && src[i + 1] === '/') {
      i += 2;
      while (i < src.length && src[i] !== '\n') i += 1;
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      i += 2;
      while (i < src.length && !(src[i] === '*' && src[i + 1] === '/')) i += 1;
      i += 2;
      continue;
    }
    if (ch === '\'' || ch === '"') {
      i = skipString(src, i, ch);
      expectRegex = false;
      continue;
    }
    if (ch === '`') {
      i = skipTemplateLiteral(src, i);
      expectRegex = false;
      continue;
    }
    if (ch === '/' && expectRegex) {
      i = skipRegex(src, i);
      expectRegex = false;
      continue;
    }
    if (ch === '(') {
      parenDepth += 1;
      expectRegex = true;
    } else if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      expectRegex = false;
    } else if (ch === '[') {
      bracketDepth += 1;
      expectRegex = true;
    } else if (ch === ']') {
      bracketDepth = Math.max(0, bracketDepth - 1);
      expectRegex = false;
    } else if (ch === '{') {
      braceDepth += 1;
      expectRegex = true;
    } else if (ch === '}') {
      if (braceDepth === 0 && parenDepth === 0 && bracketDepth === 0) {
        return i;
      }
      braceDepth = Math.max(0, braceDepth - 1);
      expectRegex = false;
    } else if (ch === ';' && parenDepth === 0 && bracketDepth === 0 && braceDepth === 0) {
      return i + 1;
    } else if (isIdentStart(ch)) {
      const st = i;
      i += 1;
      while (i < src.length && isIdentPart(src[i])) i += 1;
      expectRegex = VALUE_PREV_WORDS.has(src.slice(st, i));
      continue;
    } else {
      expectRegex = ',:=!&|?~^+-*%<>'.includes(ch);
    }
    i += 1;
  }
  return src.length;
}

function isMinifiedOrHugeScript(src) {
  if (src.length > 350_000) return true;
  if (src.length > 80_000) {
    let lines = 1;
    let idx = -1;
    while ((idx = src.indexOf('\n', idx + 1)) !== -1) {
      lines += 1;
      if (lines > 80) break;
    }
    if (lines === 1 || src.length / lines > 2000) return true;
  }
  return false;
}

export function injectInfiniteLoopGuards(code = '', options = {}) {
  const src = String(code || '');
  if (!src.trim()) return src;
  if (!options.forceLarge && isMinifiedOrHugeScript(src)) return src;

  const maxMs = Number.isFinite(options.maxMs) ? options.maxMs : 1200;
  const maxIterations = Number.isFinite(options.maxIterations) ? options.maxIterations : 2000000;
  const counterState = options._counterState || { nextId: 1 };

  function instrumentSegment(segment) {
    const chunks = [];
    let flushStart = 0;
    let i = 0;
    let expectRegex = true;
    let prevNonWsChar = '';
    let prevIdent = '';

    const flushUpTo = (pos) => {
      if (pos > flushStart) chunks.push(segment.slice(flushStart, pos));
    };

    while (i < segment.length) {
      const ch = segment[i];

      if (ch === ' ' || ch === '\t' || ch === '\n' || ch === '\r') {
        i += 1;
        continue;
      }

      if (ch === '/' && segment[i + 1] === '/') {
        const end = segment.indexOf('\n', i + 2);
        i = end === -1 ? segment.length : end;
        continue;
      }

      if (ch === '/' && segment[i + 1] === '*') {
        const end = segment.indexOf('*/', i + 2);
        i = end === -1 ? segment.length : end + 2;
        continue;
      }

      if (ch === '\'' || ch === '"') {
        i = skipString(segment, i, ch);
        expectRegex = false;
        prevNonWsChar = ch;
        prevIdent = '';
        continue;
      }

      if (ch === '`') {
        i = skipTemplateLiteral(segment, i);
        expectRegex = false;
        prevNonWsChar = '`';
        prevIdent = '';
        continue;
      }

      if (ch === '/' && expectRegex) {
        i = skipRegex(segment, i);
        expectRegex = false;
        prevNonWsChar = '/';
        prevIdent = '';
        continue;
      }

      if (isIdentStart(ch)) {
        const start = i;
        i += 1;
        while (i < segment.length && isIdentPart(segment[i])) i += 1;
        const word = segment.slice(start, i);

        // Skip property access like obj.for or obj.while
        const isPropAccess = prevNonWsChar === '.';

        if (!isPropAccess && (word === 'while' || word === 'for')) {
          const parenStart = skipWhitespaceAndComments(segment, i);
          if (segment[parenStart] === '(') {
            const parenEnd = skipBalancedParens(segment, parenStart);
            if (parenEnd !== -1) {
              const bodyStart = skipWhitespaceAndComments(segment, parenEnd);
              const alreadyGuarded =
                segment[bodyStart] === '{' &&
                /^\{\s*(?:if\(typeof __clS\d+==="undefined"\)var __clS\d+=Date\.now\(\),__clC\d+=0;)?if\(\(\(\+\+__clC\d+&1023\)===0&&/.test(
                  segment.slice(bodyStart, bodyStart + 180)
                );

              if (alreadyGuarded) {
                if (segment[bodyStart] === '{') {
                  const bodyEnd = findMatchingBrace(segment, bodyStart);
                  if (bodyEnd !== -1) {
                    i = bodyEnd;
                    expectRegex = true;
                    prevNonWsChar = '}';
                    prevIdent = '';
                    continue;
                  }
                }
              }

              const id = counterState.nextId++;
              const initStmt = `var __clS${id}=Date.now(),__clC${id}=0;`;
              const checkStmt = `if(((++__clC${id}&1023)===0&&Date.now()-__clS${id}>${maxMs})||__clC${id}>${maxIterations})throw new RangeError("Infinite loop protection: execution aborted after exceeding time limit (${maxMs}ms)");`;

              const needsBlockWrap = prevNonWsChar === ')' || prevIdent === 'else';
              const isLabeled = prevNonWsChar === ':';

              if (segment[bodyStart] === '{') {
                const bodyEnd = findMatchingBrace(segment, bodyStart);
                if (bodyEnd !== -1) {
                  flushUpTo(start);
                  const inner = instrumentSegment(segment.slice(bodyStart + 1, bodyEnd - 1));
                  const header = segment.slice(start, bodyStart + 1);
                  const guardedLoop = `${header}${checkStmt}${inner}}`;
                  if (isLabeled) {
                    const safeCheck = `if(typeof __clS${id}==="undefined")var __clS${id}=Date.now(),__clC${id}=0;${checkStmt}`;
                    chunks.push(`${header}${safeCheck}${inner}}`);
                  } else if (needsBlockWrap) {
                    chunks.push(`{${initStmt}${guardedLoop}}`);
                  } else {
                    chunks.push(`${initStmt}${guardedLoop}`);
                  }
                  i = bodyEnd;
                  flushStart = bodyEnd;
                  expectRegex = true;
                  prevNonWsChar = '}';
                  prevIdent = '';
                  continue;
                }
              } else {
                // Single-statement or empty-body loop: while (true); or for (let i=0;i<5;i++) x++;
                const stmtEnd = findSingleStatementEnd(segment, bodyStart);
                flushUpTo(start);
                const rawStmt = segment.slice(bodyStart, stmtEnd);
                const instrumentedStmt = rawStmt.trim() === ';' ? '' : instrumentSegment(rawStmt);
                const header = segment.slice(start, bodyStart);
                if (isLabeled) {
                  const safeCheck = `if(typeof __clS${id}==="undefined")var __clS${id}=Date.now(),__clC${id}=0;${checkStmt}`;
                  chunks.push(`${header}{${safeCheck}${instrumentedStmt}}`);
                } else if (needsBlockWrap) {
                  chunks.push(`{${initStmt}${header}{${checkStmt}${instrumentedStmt}}}`);
                } else {
                  chunks.push(`${initStmt}${header}{${checkStmt}${instrumentedStmt}}`);
                }
                i = stmtEnd;
                flushStart = stmtEnd;
                expectRegex = true;
                prevNonWsChar = '}';
                prevIdent = '';
                continue;
              }
            }
          }
        }

        if (!isPropAccess && word === 'do') {
          const bodyStart = skipWhitespaceAndComments(segment, i);
          if (segment[bodyStart] === '{') {
            const bodyEnd = findMatchingBrace(segment, bodyStart);
            if (bodyEnd !== -1) {
              const afterBrace = skipWhitespaceAndComments(segment, bodyEnd);
              if (segment.slice(afterBrace).startsWith('while')) {
                const parenStart = skipWhitespaceAndComments(segment, afterBrace + 5);
                if (segment[parenStart] === '(') {
                  const parenEnd = skipBalancedParens(segment, parenStart);
                  if (parenEnd !== -1) {
                    const alreadyGuarded = /^\{\s*(?:if\(typeof __clS\d+==="undefined"\)var __clS\d+=Date\.now\(\),__clC\d+=0;)?if\(\(\(\+\+__clC\d+&1023\)===0&&/.test(
                      segment.slice(bodyStart, bodyStart + 180)
                    );
                    if (alreadyGuarded) {
                      i = parenEnd;
                      expectRegex = false;
                      prevNonWsChar = ')';
                      prevIdent = '';
                      continue;
                    }
                    flushUpTo(start);
                    const id = counterState.nextId++;
                    const initStmt = `var __clS${id}=Date.now(),__clC${id}=0;`;
                    const checkStmt = `if(((++__clC${id}&1023)===0&&Date.now()-__clS${id}>${maxMs})||__clC${id}>${maxIterations})throw new RangeError("Infinite loop protection: execution aborted after exceeding time limit (${maxMs}ms)");`;
                    const inner = instrumentSegment(segment.slice(bodyStart + 1, bodyEnd - 1));
                    const tail = segment.slice(bodyEnd, parenEnd);
                    const needsBlockWrap = prevNonWsChar === ')' || prevIdent === 'else';
                    const isLabeled = prevNonWsChar === ':';
                    if (isLabeled) {
                      const safeCheck = `if(typeof __clS${id}==="undefined")var __clS${id}=Date.now(),__clC${id}=0;${checkStmt}`;
                      chunks.push(`do{${safeCheck}${inner}}${tail}`);
                    } else if (needsBlockWrap) {
                      chunks.push(`{${initStmt}do{${checkStmt}${inner}}${tail}}`);
                    } else {
                      chunks.push(`${initStmt}do{${checkStmt}${inner}}${tail}`);
                    }
                    i = parenEnd;
                    flushStart = parenEnd;
                    expectRegex = false;
                    prevNonWsChar = ')';
                    prevIdent = '';
                    continue;
                  }
                }
              }
            }
          }
        }

        expectRegex = VALUE_PREV_WORDS.has(word);
        prevNonWsChar = word[word.length - 1];
        prevIdent = word;
        continue;
      }

      expectRegex = '([,;:=!&|?~^+-*%<>'.includes(ch);
      prevNonWsChar = ch;
      prevIdent = '';
      i += 1;
    }

    flushUpTo(segment.length);
    return chunks.length === 1 ? chunks[0] : chunks.join('');
  }

  return instrumentSegment(src);
}
