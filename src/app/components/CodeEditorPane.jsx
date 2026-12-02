'use client';

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import CodeMinimap from './CodeMinimap';
import VsCodeColorPicker from './VsCodeColorPicker';
import { getMobileBarConfig } from '../lib/completions';
import CodeMirror from '@uiw/react-codemirror';
import { Annotation, EditorState, RangeSetBuilder, StateEffect, StateField } from '@codemirror/state';
import { Decoration, EditorView, ViewPlugin, WidgetType, hoverTooltip, keymap } from '@codemirror/view';
import {
  copyLineDown,
  copyLineUp,
  deleteLine,
  indentMore,
  indentWithTab,
  moveLineDown,
  moveLineUp,
  redo,
  toggleComment,
  undo,
} from '@codemirror/commands';
import {
  acceptCompletion,
  autocompletion,
  nextSnippetField,
  prevSnippetField,
  snippet,
  snippetCompletion,
  startCompletion,
} from '@codemirror/autocomplete';
import { HighlightStyle, StreamLanguage, indentUnit, syntaxHighlighting } from '@codemirror/language';
import { tags as t } from '@lezer/highlight';
import {
  highlightSelectionMatches,
  openSearchPanel,
  search,
  searchKeymap,
  selectNextOccurrence,
  selectSelectionMatches,
} from '@codemirror/search';
import { linter, lintGutter, lintKeymap } from '@codemirror/lint';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { sass } from '@codemirror/lang-sass';
import { javascript, javascriptLanguage, scopeCompletionSource } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { cpp } from '@codemirror/lang-cpp';
import { java } from '@codemirror/lang-java';
import { rust } from '@codemirror/lang-rust';
import { go } from '@codemirror/lang-go';
import { php } from '@codemirror/lang-php';
import { sql } from '@codemirror/lang-sql';
import { xml } from '@codemirror/lang-xml';
import { yaml } from '@codemirror/lang-yaml';
import { json } from '@codemirror/lang-json';
import { markdown } from '@codemirror/lang-markdown';

import { csharp, kotlin, scala, dart, objectiveC } from '@codemirror/legacy-modes/mode/clike';
import { ruby } from '@codemirror/legacy-modes/mode/ruby';
import { crystal } from '@codemirror/legacy-modes/mode/crystal';
import { swift } from '@codemirror/legacy-modes/mode/swift';
import { shell } from '@codemirror/legacy-modes/mode/shell';
import { powerShell } from '@codemirror/legacy-modes/mode/powershell';
import { lua } from '@codemirror/legacy-modes/mode/lua';
import { r } from '@codemirror/legacy-modes/mode/r';
import { perl } from '@codemirror/legacy-modes/mode/perl';
import { haskell } from '@codemirror/legacy-modes/mode/haskell';
import { elm } from '@codemirror/legacy-modes/mode/elm';
import { erlang } from '@codemirror/legacy-modes/mode/erlang';
import { julia } from '@codemirror/legacy-modes/mode/julia';
import { groovy } from '@codemirror/legacy-modes/mode/groovy';
import { clojure } from '@codemirror/legacy-modes/mode/clojure';
import { gas } from '@codemirror/legacy-modes/mode/gas';
import { pascal } from '@codemirror/legacy-modes/mode/pascal';
import { fortran } from '@codemirror/legacy-modes/mode/fortran';
import { toml } from '@codemirror/legacy-modes/mode/toml';
import { dockerFile } from '@codemirror/legacy-modes/mode/dockerfile';
import { nginx } from '@codemirror/legacy-modes/mode/nginx';
import { stex } from '@codemirror/legacy-modes/mode/stex';
import { stylus } from '@codemirror/legacy-modes/mode/stylus';
import { pug } from '@codemirror/legacy-modes/mode/pug';
import { jinja2 } from '@codemirror/legacy-modes/mode/jinja2';
import { coffeeScript } from '@codemirror/legacy-modes/mode/coffeescript';
import { liveScript } from '@codemirror/legacy-modes/mode/livescript';
import { wast } from '@codemirror/legacy-modes/mode/wast';
import { d as dLang } from '@codemirror/legacy-modes/mode/d';
import { cobol } from '@codemirror/legacy-modes/mode/cobol';
import { commonLisp } from '@codemirror/legacy-modes/mode/commonlisp';
import { scheme } from '@codemirror/legacy-modes/mode/scheme';
import { haxe } from '@codemirror/legacy-modes/mode/haxe';
import { verilog } from '@codemirror/legacy-modes/mode/verilog';
import { vhdl } from '@codemirror/legacy-modes/mode/vhdl';
import { forth } from '@codemirror/legacy-modes/mode/forth';
import { cypher } from '@codemirror/legacy-modes/mode/cypher';
import { sparql } from '@codemirror/legacy-modes/mode/sparql';
import { properties } from '@codemirror/legacy-modes/mode/properties';
import { http } from '@codemirror/legacy-modes/mode/http';
import { cmake } from '@codemirror/legacy-modes/mode/cmake';
import { tcl } from '@codemirror/legacy-modes/mode/tcl';
import { vb } from '@codemirror/legacy-modes/mode/vb';
import { vbScript } from '@codemirror/legacy-modes/mode/vbscript';
import { gherkin } from '@codemirror/legacy-modes/mode/gherkin';
import { smalltalk } from '@codemirror/legacy-modes/mode/smalltalk';
import { diff } from '@codemirror/legacy-modes/mode/diff';
import { spreadsheet } from '@codemirror/legacy-modes/mode/spreadsheet';
import { fSharp, oCaml } from '@codemirror/legacy-modes/mode/mllike';
import { sas } from '@codemirror/legacy-modes/mode/sas';
import { octave } from '@codemirror/legacy-modes/mode/octave';
import { xQuery } from '@codemirror/legacy-modes/mode/xquery';
import { puppet } from '@codemirror/legacy-modes/mode/puppet';
import { eiffel } from '@codemirror/legacy-modes/mode/eiffel';
import { dylan } from '@codemirror/legacy-modes/mode/dylan';
import { factor } from '@codemirror/legacy-modes/mode/factor';
import { mathematica } from '@codemirror/legacy-modes/mode/mathematica';
import { protobuf } from '@codemirror/legacy-modes/mode/protobuf';
import { apl } from '@codemirror/legacy-modes/mode/apl';

import { diagnose } from '../lib/diagnostics';
import { createLanguageCompletionSource } from '../lib/completions';
import {
  createColorDecoratorExtension,
  formatColorToken,
  parseColorToken,
} from '../lib/colorDecorator';
import { lookupContextualFlashcard } from '../lib/flashcardsEngine';
import { EDITOR_THEMES, isAiExtensionInstalled } from '../lib/marketplaceCatalog';
import { useI18n } from '../lib/LocaleContext';
import { getLangMeta } from '../lib/workspaces';
import { computeMinimalTextChange, remapOffsetAcrossChange } from '../lib/collabMerge';

const remoteSyncAnnotation = Annotation.define();
const setRemoteCursorsEffect = StateEffect.define();

class RemoteCursorWidget extends WidgetType {
  constructor(name, color, isTyping) {
    super();
    this.name = name || 'Collaborator';
    this.color = color || '#10b981';
    this.isTyping = Boolean(isTyping);
  }
  eq(other) {
    return other.name === this.name && other.color === this.color && other.isTyping === this.isTyping;
  }
  toDOM() {
    const wrap = document.createElement('span');
    wrap.className = 'cm-remote-cursor-anchor';
    wrap.setAttribute('aria-hidden', 'true');

    const caret = document.createElement('span');
    caret.className = 'cm-remote-cursor-caret';
    caret.style.backgroundColor = this.color;

    const label = document.createElement('span');
    label.className = 'cm-remote-cursor-label';
    label.style.backgroundColor = this.color;
    label.textContent = this.name;

    if (this.isTyping) {
      const dot = document.createElement('span');
      dot.className = 'cm-remote-cursor-typing';
      label.appendChild(dot);
    }

    wrap.appendChild(caret);
    wrap.appendChild(label);
    return wrap;
  }
  ignoreEvent() {
    return true;
  }
}

function buildRemoteCursorDecorations(doc, cursors = []) {
  if (!Array.isArray(cursors) || cursors.length === 0) return Decoration.none;
  const maxPos = doc.length;
  const decos = [];

  for (const c of cursors) {
    if (!c || !c.uid) continue;
    const color = c.color || '#10b981';
    const rawHead = typeof c.head === 'number' ? c.head : 0;
    const rawAnchor = typeof c.anchor === 'number' ? c.anchor : rawHead;
    let head = Math.max(0, Math.min(maxPos, rawHead));
    let anchor = Math.max(0, Math.min(maxPos, rawAnchor));

    // Fallback to line/col when offset isn't aligned yet
    if (typeof c.line === 'number' && c.line >= 1 && c.line <= doc.lines && rawHead === 0 && (c.col || 1) > 1) {
      const lineObj = doc.line(c.line);
      head = Math.min(lineObj.to, lineObj.from + Math.max(0, (c.col || 1) - 1));
      anchor = head;
    }

    const from = Math.min(anchor, head);
    const to = Math.max(anchor, head);
    if (to > from) {
      decos.push({
        from,
        to,
        deco: Decoration.mark({
          attributes: {
            style: `background-color: ${color}2e; border-bottom: 1.5px solid ${color};`,
          },
        }),
      });
    }

    decos.push({
      from: head,
      to: head,
      deco: Decoration.widget({
        widget: new RemoteCursorWidget(c.displayName, color, c.isTyping),
        side: 1,
      }),
    });
  }

  decos.sort((a, b) => a.from - b.from || a.to - b.to);
  const builder = new RangeSetBuilder();
  for (const item of decos) {
    builder.add(item.from, item.to, item.deco);
  }
  return builder.finish();
}

const remoteCursorsField = StateField.define({
  create() {
    return { list: [], decorations: Decoration.none };
  },
  update(state, tr) {
    let list = state.list;
    let changed = tr.docChanged;
    for (const eff of tr.effects) {
      if (eff.is(setRemoteCursorsEffect)) {
        list = Array.isArray(eff.value) ? eff.value : [];
        changed = true;
      }
    }
    if (!changed) return state;
    return {
      list,
      decorations: buildRemoteCursorDecorations(tr.state.doc, list),
    };
  },
  provide: (f) => EditorView.decorations.from(f, (v) => v.decorations),
});

function getLangExtension(lang, autoCloseTags = true) {
  switch (lang) {
    case 'html':
    case 'tailwind':
    case 'bootstrap':
    case 'alpine':
    case 'htmx':
    case 'vue':
    case 'nuxt':
    case 'svelte':
    case 'sveltekit':
    case 'astro':
    case 'handlebars':
    case 'ejs':
    case 'nunjucks':
    case 'mustache':
    case 'liquid':
    case 'twig':
    case 'blade':
    case 'razor':
    case 'erb':
    case 'marko':
      return html({ autoCloseTags, matchClosingTags: autoCloseTags });
    case 'css':
    case 'cssmodules':
    case 'postcss':
    case 'less':
      return css();
    case 'scss':
      return sass();
    case 'stylus':
      return StreamLanguage.define(stylus);
    case 'pug':
    case 'haml':
    case 'slim':
      return StreamLanguage.define(pug);
    case 'jinja':
      return StreamLanguage.define(jinja2);
    case 'coffeescript':
      return StreamLanguage.define(coffeeScript);
    case 'livescript':
      return StreamLanguage.define(liveScript);
    case 'wasm':
      return StreamLanguage.define(wast);
    case 'js':
      return typeof window !== 'undefined'
        ? [javascript({ jsx: true }), javascriptLanguage.data.of({ autocomplete: scopeCompletionSource(window) })]
        : javascript({ jsx: true });
    case 'jsx':
    case 'preact':
    case 'express':
    case 'threejs':
      return javascript({ jsx: true });
    case 'ts':
    case 'angular':
    case 'nestjs':
    case 'lit':
    case 'hono':
    case 'trpc':
    case 'drizzle':
    case 'deno':
    case 'bun':
    case 'vite':
    case 'playwright':
    case 'pulumi':
    case 'prisma':
    case 'graphql':
    case 'thrift':
    case 'capnp':
    case 'flatbuffers':
    case 'bicep':
    case 'cue':
    case 'jsonnet':
    case 'solidity':
    case 'tact':
    case 'cadence':
    case 'yul':
    case 'circom':
    case 'p4':
    case 'shaderlab':
    case 'reasonml':
    case 'rescript':
    case 'angelscript':
      return javascript({ typescript: true });
    case 'tsx':
    case 'nextjs':
    case 'solid':
    case 'qwik':
    case 'remix':
    case 'reactnative':
      return javascript({ jsx: true, typescript: true });
    case 'python':
    case 'fastapi':
    case 'django':
    case 'flask':
    case 'pytorch':
    case 'tensorflow':
    case 'keras':
    case 'jax':
    case 'sklearn':
    case 'pandas':
    case 'numpy':
    case 'huggingface':
    case 'langchain':
    case 'pyspark':
    case 'polars':
    case 'triton':
    case 'sagemath':
    case 'mojo':
    case 'vyper':
    case 'gdscript':
    case 'renpy':
    case 'starlark':
    case 'meson':
    case 'bazel':
      return python();
    case 'c':
    case 'cpp':
    case 'objcpp':
    case 'cuda':
    case 'opencl':
    case 'wgsl':
    case 'glsl':
    case 'hlsl':
    case 'pike':
    case 'stan':
    case 'mlir':
    case 'awk':
      return cpp();
    case 'java':
    case 'beanshell':
    case 'ballerina':
    case 'apex':
      return java();
    case 'rust':
    case 'ink':
    case 'anchor':
    case 'zig':
    case 'v':
    case 'odin':
    case 'gleam':
    case 'carbon':
    case 'move':
    case 'cairo':
    case 'sway':
    case 'noir':
      return rust();
    case 'go':
    case 'gomod':
      return go();
    case 'php':
      return php();
    case 'sql':
    case 'postgresql':
    case 'mysql':
    case 'sqlite':
    case 'plsql':
    case 'tsql':
    case 'duckdb':
    case 'dbt':
    case 'abap':
      return sql({ upperCaseKeywords: true });
    case 'xml':
    case 'xslt':
    case 'svg':
    case 'maven':
      return xml();
    case 'xquery':
      return StreamLanguage.define(xQuery);
    case 'yaml':
    case 'dockercompose':
    case 'kubernetes':
    case 'helm':
    case 'cloudformation':
    case 'awssam':
    case 'serverless':
    case 'ansible':
    case 'githubactions':
    case 'gitlabci':
    case 'circleci':
    case 'openapi':
    case 'asyncapi':
    case 'traefik':
    case 'envoy':
      return yaml();
    case 'json':
    case 'json5':
    case 'jsonc':
    case 'jsonld':
    case 'jupyter':
    case 'avro':
    case 'onnx':
      return json();
    case 'markdown':
    case 'mdx':
    case 'asciidoc':
    case 'rst':
    case 'org':
      return markdown();
    case 'csharp':
    case 'qsharp':
    case 'vala':
    case 'terraform':
    case 'opentofu':
    case 'packer':
    case 'nix':
      return StreamLanguage.define(csharp);
    case 'objc':
      return StreamLanguage.define(objectiveC);
    case 'kotlin':
    case 'jetpackcompose':
      return StreamLanguage.define(kotlin);
    case 'scala':
      return StreamLanguage.define(scala);
    case 'dart':
    case 'flutter':
      return StreamLanguage.define(dart);
    case 'ruby':
    case 'elixir':
    case 'vagrant':
    case 'genie':
    case 'chapel':
    case 'pony':
      return StreamLanguage.define(ruby);
    case 'crystal':
      return StreamLanguage.define(crystal);
    case 'swift':
    case 'swiftui':
      return StreamLanguage.define(swift);
    case 'bash':
    case 'zsh':
    case 'fish':
    case 'nushell':
    case 'makefile':
    case 'nim':
    case 'sed':
    case 'expect':
    case 'cron':
    case 'rexx':
    case 'autohotkey':
    case 'applescript':
    case 'batch':
    case 'jq':
    case 'kusto':
    case 'promql':
    case 'logql':
    case 'mermaid':
    case 'plantuml':
    case 'graphviz':
    case 'regex':
    case 'michelson':
      return StreamLanguage.define(shell);
    case 'powershell':
      return StreamLanguage.define(powerShell);
    case 'lua':
    case 'luau':
    case 'love2d':
    case 'pico8':
      return StreamLanguage.define(lua);
    case 'r':
      return StreamLanguage.define(r);
    case 'perl':
      return StreamLanguage.define(perl);
    case 'haskell':
    case 'purescript':
    case 'idris':
    case 'coq':
    case 'lean':
    case 'agda':
    case 'dhall':
    case 'mercury':
      return StreamLanguage.define(haskell);
    case 'elm':
      return StreamLanguage.define(elm);
    case 'erlang':
    case 'prolog':
      return StreamLanguage.define(erlang);
    case 'julia':
      return StreamLanguage.define(julia);
    case 'groovy':
    case 'gradle':
    case 'jenkinsfile':
      return StreamLanguage.define(groovy);
    case 'clojure':
    case 'clarity':
    case 'guix':
      return StreamLanguage.define(clojure);
    case 'asm':
    case 'armasm':
    case 'riscv':
    case 'llvm':
      return StreamLanguage.define(gas);
    case 'pascal':
    case 'ada':
    case 'modula2':
      return StreamLanguage.define(pascal);
    case 'fortran':
      return StreamLanguage.define(fortran);
    case 'toml':
    case 'cargo':
      return StreamLanguage.define(toml);
    case 'dockerfile':
      return StreamLanguage.define(dockerFile);
    case 'nginx':
    case 'caddyfile':
    case 'apache':
      return StreamLanguage.define(nginx);
    case 'latex':
    case 'typst':
    case 'bibtex':
      return StreamLanguage.define(stex);
    case 'd':
      return StreamLanguage.define(dLang);
    case 'cobol':
      return StreamLanguage.define(cobol);
    case 'lisp':
      return StreamLanguage.define(commonLisp);
    case 'scheme':
    case 'racket':
    case 'func':
      return StreamLanguage.define(scheme);
    case 'haxe':
      return StreamLanguage.define(haxe);
    case 'systemverilog':
    case 'verilog':
      return StreamLanguage.define(verilog);
    case 'vhdl':
      return StreamLanguage.define(vhdl);
    case 'forth':
      return StreamLanguage.define(forth);
    case 'cypher':
      return StreamLanguage.define(cypher);
    case 'sparql':
      return StreamLanguage.define(sparql);
    case 'ini':
    case 'dotenv':
    case 'systemd':
      return StreamLanguage.define(properties);
    case 'http':
      return StreamLanguage.define(http);
    case 'cmake':
      return StreamLanguage.define(cmake);
    case 'tcl':
      return StreamLanguage.define(tcl);
    case 'vb':
      return StreamLanguage.define(vb);
    case 'vbscript':
      return StreamLanguage.define(vbScript);
    case 'gherkin':
    case 'robotframework':
      return StreamLanguage.define(gherkin);
    case 'smalltalk':
    case 'io':
      return StreamLanguage.define(smalltalk);
    case 'diff':
      return StreamLanguage.define(diff);
    case 'csv':
    case 'tsv':
      return StreamLanguage.define(spreadsheet);
    case 'fsharp':
      return StreamLanguage.define(fSharp);
    case 'ocaml':
      return StreamLanguage.define(oCaml);
    case 'sas':
    case 'spss':
    case 'stata':
      return StreamLanguage.define(sas);
    case 'octave':
    case 'matlab':
    case 'scilab':
      return StreamLanguage.define(octave);
    case 'wolfram':
      return StreamLanguage.define(mathematica);
    case 'puppet':
      return StreamLanguage.define(puppet);
    case 'eiffel':
      return StreamLanguage.define(eiffel);
    case 'dylan':
      return StreamLanguage.define(dylan);
    case 'factor':
      return StreamLanguage.define(factor);
    case 'protobuf':
      return StreamLanguage.define(protobuf);
    case 'apl':
      return StreamLanguage.define(apl);
    default: {
      const customMeta = getLangMeta(lang);
      if (customMeta?.isCustom && customMeta.syntaxFamily && customMeta.syntaxFamily !== 'none' && customMeta.syntaxFamily !== lang) {
        return getLangExtension(customMeta.syntaxFamily, autoCloseTags);
      }
      return [];
    }
  }
}

function createIndentGuides(tabSize = 2) {
  const step = Math.max(2, tabSize || 2);
  const guideMark = Decoration.mark({ class: 'cm-indent-guide' });

  const buildGuides = (view) => {
    const builder = new RangeSetBuilder();
    const seenLines = new Set();
    for (const { from, to } of view.visibleRanges) {
      let pos = from;
      while (pos <= to) {
        const line = view.state.doc.lineAt(pos);
        if (!seenLines.has(line.number)) {
          seenLines.add(line.number);
          const match = line.text.match(/^[ \t]+/);
          if (match) {
            const prefix = match[0];
            let col = 0;
            let spanStart = -1;
            for (let i = 0; i < prefix.length; i++) {
              if (prefix[i] === '\t') {
                builder.add(line.from + i, line.from + i + 1, guideMark);
                col = 0;
                spanStart = -1;
              } else {
                if (col === 0) spanStart = i;
                col++;
                if (col === step && spanStart >= 0) {
                  builder.add(line.from + spanStart, line.from + i + 1, guideMark);
                  col = 0;
                  spanStart = -1;
                }
              }
            }
          }
        }
        if (line.to >= to) break;
        pos = line.to + 1;
      }
    }
    return builder.finish();
  };

  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = buildGuides(view);
      }
      update(update) {
        if (update.docChanged || update.viewportChanged) {
          this.decorations = buildGuides(update.view);
        }
      }
    },
    { decorations: (v) => v.decorations }
  );
}

function createIndentRainbowExtension(tabSize = 2) {
  const step = Math.max(2, tabSize || 2);
  const bandMarks = [0, 1, 2, 3].map((i) => Decoration.mark({ class: `cm-indent-rainbow-${i}` }));

  const buildBands = (view) => {
    const builder = new RangeSetBuilder();
    const seenLines = new Set();
    for (const { from, to } of view.visibleRanges) {
      let pos = from;
      while (pos <= to) {
        const line = view.state.doc.lineAt(pos);
        if (!seenLines.has(line.number)) {
          seenLines.add(line.number);
          const match = line.text.match(/^[ ]+/);
          if (match) {
            const len = match[0].length;
            let bandIdx = 0;
            for (let i = 0; i + step <= len; i += step) {
              builder.add(line.from + i, line.from + i + step, bandMarks[bandIdx % 4]);
              bandIdx++;
            }
          }
        }
        if (line.to >= to) break;
        pos = line.to + 1;
      }
    }
    return builder.finish();
  };

  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = buildBands(view);
      }
      update(update) {
        if (update.docChanged || update.viewportChanged) {
          this.decorations = buildBands(update.view);
        }
      }
    },
    { decorations: (v) => v.decorations }
  );
}

// Authentic VS Code Dark+ Syntax Highlighting
const darkHighlightStyle = HighlightStyle.define([
  { tag: t.comment, color: '#6A9955', fontStyle: 'italic' },
  { tag: [t.controlKeyword, t.moduleKeyword], color: '#C586C0' },
  { tag: [t.keyword, t.operatorKeyword, t.definitionKeyword], color: '#569CD6' },
  { tag: [t.operator, t.punctuation, t.separator], color: '#D4D4D4' },
  { tag: [t.string, t.special(t.string)], color: '#CE9178' },
  { tag: [t.regexp], color: '#D16969' },
  { tag: [t.number, t.integer, t.float, t.unit], color: '#B5CEA8' },
  { tag: [t.bool, t.null, t.atom], color: '#569CD6' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#DCDCAA' },
  { tag: [t.definition(t.variableName), t.variableName], color: '#9CDCFE' },
  { tag: [t.propertyName, t.definition(t.propertyName)], color: '#9CDCFE' },
  { tag: [t.className, t.typeName, t.namespace], color: '#4EC9B0' },
  { tag: [t.tagName], color: '#569CD6' },
  { tag: [t.angleBracket], color: '#808080' },
  { tag: [t.attributeName], color: '#9CDCFE' },
  { tag: [t.attributeValue], color: '#CE9178' },
  { tag: [t.color], color: '#CE9178' },
  { tag: [t.heading], color: '#569CD6', fontWeight: '600' },
  { tag: [t.invalid], color: '#F44747', textDecoration: 'underline' },
]);

// Authentic VS Code Light+ Syntax Highlighting
const lightHighlightStyle = HighlightStyle.define([
  { tag: t.comment, color: '#008000', fontStyle: 'italic' },
  { tag: [t.controlKeyword, t.moduleKeyword], color: '#AF00DB' },
  { tag: [t.keyword, t.operatorKeyword, t.definitionKeyword], color: '#0000FF' },
  { tag: [t.operator, t.punctuation, t.separator], color: '#000000' },
  { tag: [t.string, t.special(t.string)], color: '#A31515' },
  { tag: [t.regexp], color: '#811F3F' },
  { tag: [t.number, t.integer, t.float, t.unit], color: '#098658' },
  { tag: [t.bool, t.null, t.atom], color: '#0000FF' },
  { tag: [t.function(t.variableName), t.function(t.propertyName)], color: '#795E26' },
  { tag: [t.definition(t.variableName), t.variableName], color: '#001080' },
  { tag: [t.propertyName, t.definition(t.propertyName)], color: '#001080' },
  { tag: [t.className, t.typeName, t.namespace], color: '#267F99' },
  { tag: [t.tagName], color: '#800000' },
  { tag: [t.angleBracket], color: '#800000' },
  { tag: [t.attributeName], color: '#E50000' },
  { tag: [t.attributeValue], color: '#0000FF' },
  { tag: [t.color], color: '#0451A5' },
  { tag: [t.heading], color: '#800000', fontWeight: '600' },
  { tag: [t.invalid], color: '#CD3131', textDecoration: 'underline' },
]);

const lightEditorTheme = EditorView.theme(
  {
    '&': { backgroundColor: '#ffffff', color: '#000000' },
    '.cm-content': { caretColor: '#000000' },
    '.cm-gutters': { backgroundColor: '#ffffff', color: '#237893', borderRight: 'none' },
    '.cm-activeLine': { backgroundColor: 'rgba(0, 0, 0, 0.03)', outline: '1px solid rgba(0, 0, 0, 0.04)' },
    '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#0b216f', fontWeight: '600' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: '#add6ff' },
    '.cm-tooltip': { backgroundColor: '#f3f3f3', border: '1px solid #c8c8c8', color: '#333333', borderRadius: '3px', boxShadow: '0 4px 16px rgba(0, 0, 0, 0.14)' },
    '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: '#0060c0', color: '#ffffff' },
  },
  { dark: false }
);

const darkEditorTheme = EditorView.theme(
  {
    '&': { backgroundColor: '#1e1e1e', color: '#d4d4d4' },
    '.cm-content': { caretColor: '#aeafad' },
    '.cm-gutters': { backgroundColor: '#1e1e1e', color: '#858585', borderRight: 'none' },
    '.cm-activeLine': { backgroundColor: 'rgba(255, 255, 255, 0.04)', outline: '1px solid #282828' },
    '.cm-activeLineGutter': { backgroundColor: 'transparent', color: '#c6c6c6' },
    '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': { backgroundColor: '#264f78' },
    '.cm-tooltip': { backgroundColor: '#252526', border: '1px solid #454545', color: '#cccccc', borderRadius: '3px', boxShadow: '0 8px 24px rgba(0, 0, 0, 0.55)' },
    '.cm-tooltip-autocomplete > ul > li[aria-selected]': { backgroundColor: '#04395e', color: '#ffffff' },
  },
  { dark: true }
);

const PAIR_MAP = {
  '(': '()',
  '[': '[]',
  '{': '{}',
  '"': '""',
  "'": "''",
  '`': '``',
};

function buildCustomEditorThemeAndHighlight(themeDef) {
  if (!themeDef || themeDef.id === 'default' || !themeDef.tokens) return null;
  const tok = themeDef.tokens;
  const editorTheme = EditorView.theme(
    {
      '&': { backgroundColor: themeDef.bg, color: themeDef.fg },
      '.cm-content': { caretColor: themeDef.caret || themeDef.accent || '#ffffff' },
      '.cm-gutters': {
        backgroundColor: themeDef.gutterBg || themeDef.bg,
        color: themeDef.gutterFg || '#6b7280',
        borderRight: 'none',
      },
      '.cm-activeLine': { backgroundColor: themeDef.activeLine || 'rgba(255,255,255,0.05)' },
      '.cm-activeLineGutter': { backgroundColor: 'transparent', color: themeDef.fg, fontWeight: '600' },
      '&.cm-focused .cm-selectionBackground, .cm-selectionBackground, ::selection': {
        backgroundColor: themeDef.selection || '#264f78',
      },
      '.cm-tooltip': {
        backgroundColor: themeDef.gutterBg || themeDef.bg,
        border: `1px solid ${themeDef.gutterFg || '#334155'}`,
        color: themeDef.fg,
        borderRadius: '4px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
      },
      '.cm-tooltip-autocomplete > ul > li[aria-selected]': {
        backgroundColor: themeDef.selection || '#04395e',
        color: '#ffffff',
      },
    },
    { dark: themeDef.isDark !== false }
  );

  const highlightStyle = HighlightStyle.define([
    { tag: t.comment, color: tok.comment, fontStyle: 'italic' },
    { tag: [t.controlKeyword, t.moduleKeyword], color: tok.control },
    { tag: [t.keyword, t.operatorKeyword, t.definitionKeyword], color: tok.keyword },
    { tag: [t.operator, t.punctuation, t.separator], color: tok.operator },
    { tag: [t.string, t.special(t.string)], color: tok.string },
    { tag: [t.regexp], color: tok.regexp },
    { tag: [t.number, t.integer, t.float, t.unit], color: tok.number },
    { tag: [t.bool, t.null, t.atom], color: tok.bool },
    { tag: [t.function(t.variableName), t.function(t.propertyName)], color: tok.fn },
    { tag: [t.definition(t.variableName), t.variableName], color: tok.varName },
    { tag: [t.propertyName, t.definition(t.propertyName)], color: tok.prop },
    { tag: [t.className, t.typeName, t.namespace], color: tok.typeName },
    { tag: [t.tagName], color: tok.tag },
    { tag: [t.angleBracket], color: tok.operator },
    { tag: [t.attributeName], color: tok.attr },
    { tag: [t.attributeValue], color: tok.string },
    { tag: [t.color], color: tok.string },
    { tag: [t.heading], color: tok.fn, fontWeight: '600' },
    { tag: [t.invalid], color: tok.invalid, textDecoration: 'underline' },
  ]);

  return { editorTheme, highlightStyle };
}

function createRainbowBracketsExtension() {
  const marks = [0, 1, 2, 3].map((i) => Decoration.mark({ class: `cm-rainbow-${i}` }));
  const build = (view) => {
    const builder = new RangeSetBuilder();
    const doc = view.state.doc;
    let maxEnd = 0;
    for (const r of view.visibleRanges) {
      if (r.to > maxEnd) maxEnd = r.to;
    }
    const text = doc.sliceString(0, Math.min(doc.length, maxEnd));
    let depth = 0;
    const isVisible = (pos) => view.visibleRanges.some((r) => pos >= r.from && pos < r.to);

    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (ch === '(' || ch === '[' || ch === '{') {
        const cls = marks[depth % 4];
        if (isVisible(i)) builder.add(i, i + 1, cls);
        depth++;
      } else if (ch === ')' || ch === ']' || ch === '}') {
        depth = Math.max(0, depth - 1);
        const cls = marks[depth % 4];
        if (isVisible(i)) builder.add(i, i + 1, cls);
      }
    }
    return builder.finish();
  };

  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = build(view);
      }
      update(update) {
        if (update.docChanged || update.viewportChanged) {
          this.decorations = build(update.view);
        }
      }
    },
    { decorations: (v) => v.decorations }
  );
}

function createTodoHighlightExtension() {
  const todoMark = Decoration.mark({ class: 'cm-todo-mark' });
  const fixmeMark = Decoration.mark({ class: 'cm-fixme-mark' });
  const noteMark = Decoration.mark({ class: 'cm-note-mark' });

  const build = (view) => {
    const builder = new RangeSetBuilder();
    const doc = view.state.doc;
    const seen = new Set();
    for (const { from, to } of view.visibleRanges) {
      let pos = from;
      while (pos <= to) {
        const line = doc.lineAt(pos);
        if (!seen.has(line.number)) {
          seen.add(line.number);
          const re = /\b(TODO|FIXME|HACK|NOTE)\b:?/g;
          let m;
          while ((m = re.exec(line.text)) !== null) {
            const word = m[1];
            const mark =
              word === 'FIXME' || word === 'HACK'
                ? fixmeMark
                : word === 'NOTE'
                  ? noteMark
                  : todoMark;
            builder.add(line.from + m.index, line.from + m.index + m[0].length, mark);
          }
        }
        if (line.to >= to) break;
        pos = line.to + 1;
      }
    }
    return builder.finish();
  };

  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = build(view);
      }
      update(update) {
        if (update.docChanged || update.viewportChanged) {
          this.decorations = build(update.view);
        }
      }
    },
    { decorations: (v) => v.decorations }
  );
}

class ErrorLensInlineWidget extends WidgetType {
  constructor(message, severity) {
    super();
    this.message = message;
    this.severity = severity;
  }
  eq(other) {
    return other.message === this.message && other.severity === this.severity;
  }
  toDOM() {
    const span = document.createElement('span');
    span.className = `cm-error-lens-inline ${
      this.severity === 'warning' ? 'cm-error-lens-warning' : 'cm-error-lens-error'
    }`;
    span.textContent = `${this.severity === 'warning' ? '⚠' : '✖'} ${this.message}`;
    return span;
  }
  ignoreEvent() {
    return true;
  }
}

function createErrorLensExtension(lang, locale) {
  const build = (view) => {
    const builder = new RangeSetBuilder();
    const doc = view.state.doc;
    const issues = diagnose(doc.toString(), lang, locale);
    if (!issues || issues.length === 0) return builder.finish();
    const seenLine = new Set();
    const items = [];
    for (const item of issues) {
      const ln = Math.min(Math.max(1, item.line || 1), doc.lines);
      if (seenLine.has(ln)) continue;
      seenLine.add(ln);
      const lineInfo = doc.line(ln);
      items.push({ pos: lineInfo.to, item });
      if (items.length >= 15) break;
    }
    items.sort((a, b) => a.pos - b.pos);
    for (const { pos, item } of items) {
      builder.add(
        pos,
        pos,
        Decoration.widget({
          widget: new ErrorLensInlineWidget(item.why || item.fix || 'Issue', item.severity),
          side: 1,
        })
      );
    }
    return builder.finish();
  };

  return ViewPlugin.fromClass(
    class {
      constructor(view) {
        this.decorations = build(view);
      }
      update(update) {
        if (update.docChanged || update.viewportChanged) {
          this.decorations = build(update.view);
        }
      }
    },
    { decorations: (v) => v.decorations }
  );
}

function getMarketplaceSnippetCompletions(lang, installedExtensions = {}) {
  const list = [];
  const l = String(lang || '').toLowerCase();

  if (
    installedExtensions['es7-react-snippets'] !== false &&
    ['js', 'jsx', 'ts', 'tsx', 'nextjs', 'preact', 'solid'].includes(l)
  ) {
    const reactSnippets = [
      ['rafce', 'React Arrow Component Export', 'const ${1:ComponentName} = () => {\n\treturn (\n\t\t<div>\n\t\t\t${2}\n\t\t</div>\n\t);\n};\n\nexport default ${1:ComponentName};'],
      ['usf', 'React useState Hook', 'const [${1:state}, set${2:State}] = useState(${3:null});'],
      ['uef', 'React useEffect Hook', 'useEffect(() => {\n\t${1}\n\treturn () => {};\n}, [${2}]);'],
      ['urf', 'React useRef Hook', 'const ${1:ref} = useRef(${2:null});'],
      ['clg', 'console.log()', 'console.log(${1});'],
      ['imp', 'ES Module import', "import ${1:moduleName} from '${2:package}';"],
      ['trycatch', 'Try/Catch block', 'try {\n\t${1}\n} catch (error) {\n\tconsole.error(error);\n}'],
      ['fetchjson', 'Async fetch JSON', "const res = await fetch('${1:/api/data}');\nconst data = await res.json();"],
    ];
    for (const [label, detail, tpl] of reactSnippets) {
      list.push(snippetCompletion(tpl, { label, detail: `ES7+ · ${detail}`, type: 'snippet', boost: 25 }));
    }
  }

  if (
    installedExtensions['tailwind-intellisense'] !== false &&
    ['html', 'jsx', 'tsx', 'nextjs', 'vue', 'svelte', 'astro', 'tailwind'].includes(l)
  ) {
    const twClasses = [
      ['flex items-center justify-between', 'Tailwind Flex Row', 'flex items-center justify-between'],
      ['grid grid-cols-1 md:grid-cols-3 gap-4', 'Tailwind Responsive Grid', 'grid grid-cols-1 md:grid-cols-3 gap-4'],
      ['rounded-xl border border-slate-200 bg-white p-4 shadow-sm', 'Tailwind Card', 'rounded-xl border border-slate-200 bg-white p-4 shadow-sm'],
      ['px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold', 'Tailwind Primary Button', 'px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-semibold'],
      ['min-h-screen bg-slate-950 text-slate-100', 'Tailwind Dark Shell', 'min-h-screen bg-slate-950 text-slate-100'],
    ];
    for (const [label, detail, tpl] of twClasses) {
      list.push(snippetCompletion(tpl, { label, detail: `Tailwind · ${detail}`, type: 'property', boost: 21 }));
    }
  }

  if (
    installedExtensions['html-emmet-pack'] !== false &&
    ['html', 'tailwind', 'bootstrap', 'vue', 'svelte', 'astro'].includes(l)
  ) {
    const emmetSnippets = [
      ['navbar', 'Emmet Responsive Navbar', '<header class="navbar">\n\t<a href="#" class="brand">${1:Brand}</a>\n\t<nav>\n\t\t<a href="#home">${2:Home}</a>\n\t\t<a href="#about">${3:About}</a>\n\t</nav>\n</header>'],
      ['hero', 'Emmet Hero Banner', '<section class="hero">\n\t<h1>${1:Welcome}</h1>\n\t<p>${2:Subtitle goes here}</p>\n\t<button type="button">${3:Get Started}</button>\n</section>'],
      ['card', 'Emmet Feature Card', '<article class="card">\n\t<h3>${1:Card Title}</h3>\n\t<p>${2:Card description}</p>\n</article>'],
      ['grid3', 'Emmet 3-Column Grid', '<div style="display:grid;grid-template-columns:repeat(3,1fr);gap:16px">\n\t<div>${1:Item 1}</div>\n\t<div>${2:Item 2}</div>\n\t<div>${3:Item 3}</div>\n</div>'],
      ['formgroup', 'Emmet Accessible Input Group', '<div class="field">\n\t<label for="${1:email}">${2:Email}</label>\n\t<input id="${1:email}" type="${3:email}" required />\n</div>'],
    ];
    for (const [label, detail, tpl] of emmetSnippets) {
      list.push(snippetCompletion(tpl, { label, detail: `Emmet · ${detail}`, type: 'snippet', boost: 23 }));
    }
  }

  if (
    installedExtensions['python-pack'] !== false &&
    ['python', 'fastapi', 'django', 'flask', 'pandas', 'numpy', 'pytorch'].includes(l)
  ) {
    const pySnippets = [
      ['dataclass', 'Python @dataclass', 'from dataclasses import dataclass\n\n@dataclass\nclass ${1:Item}:\n\tname: str\n\tvalue: int = 0'],
      ['asyncdef', 'Python async def', 'async def ${1:fetch_data}(${2:url: str}):\n\t${3:pass}'],
      ['listcomp', 'List comprehension', '[${1:x} for ${2:x} in ${3:items} if ${4:True}]'],
      ['ifmain', 'Python main entry', 'if __name__ == "__main__":\n\t${1:main()}'],
    ];
    for (const [label, detail, tpl] of pySnippets) {
      list.push(snippetCompletion(tpl, { label, detail: `Python Pack · ${detail}`, type: 'snippet', boost: 24 }));
    }
  }

  if (
    installedExtensions['sql-explorer-pack'] === true &&
    ['sql', 'postgresql', 'mysql', 'sqlite', 'duckdb', 'tsql', 'plsql'].includes(l)
  ) {
    const sqlSnippets = [
      ['cte', 'SQL WITH (CTE)', 'WITH ${1:cte_name} AS (\n\tSELECT ${2:*}\n\tFROM ${3:table_name}\n)\nSELECT * FROM ${1:cte_name};'],
      ['leftjoin', 'SQL LEFT JOIN', 'SELECT ${1:a.*}, ${2:b.*}\nFROM ${3:table_a} a\nLEFT JOIN ${4:table_b} b ON a.id = b.${5:a_id};'],
      ['rownum', 'SQL ROW_NUMBER Window', 'ROW_NUMBER() OVER (PARTITION BY ${1:col} ORDER BY ${2:created_at} DESC) AS rn'],
    ];
    for (const [label, detail, tpl] of sqlSnippets) {
      list.push(snippetCompletion(tpl, { label, detail: `SQL Explorer · ${detail}`, type: 'snippet', boost: 24 }));
    }
  }

  if (
    installedExtensions['typescript-snippets'] !== false &&
    ['ts', 'tsx', 'nextjs', 'angular', 'nestjs'].includes(l)
  ) {
    const tsSnippets = [
      ['tsiface', 'TypeScript interface', 'export interface ${1:ModelName} {\n\tid: string;\n\t${2:name}: ${3:string};\n}'],
      ['tstype', 'TypeScript type alias', 'export type ${1:Status} = ${2:"idle" | "loading" | "success"};'],
      ['tsenum', 'TypeScript enum', 'export enum ${1:Role} {\n\tAdmin = "ADMIN",\n\tUser = "USER",\n}'],
      ['tsgeneric', 'Generic async function', 'export async function ${1:fetchTyped}<T>(url: string): Promise<T> {\n\tconst res = await fetch(url);\n\treturn res.json() as Promise<T>;\n}'],
    ];
    for (const [label, detail, tpl] of tsSnippets) {
      list.push(snippetCompletion(tpl, { label, detail: `TS Hero · ${detail}`, type: 'snippet', boost: 24 }));
    }
  }

  if (
    installedExtensions['css-flexbox-grid-pack'] !== false &&
    ['css', 'scss', 'less', 'postcss', 'stylus'].includes(l)
  ) {
    const cssSnippets = [
      ['flexcenter', 'CSS Flexbox Center', 'display: flex;\nalign-items: center;\njustify-content: center;\ngap: ${1:12px};'],
      ['gridauto', 'CSS Auto-Fit Grid', 'display: grid;\ngrid-template-columns: repeat(auto-fit, minmax(${1:240px}, 1fr));\ngap: ${2:16px};'],
      ['glasscard', 'CSS Glassmorphism Card', 'background: rgba(255, 255, 255, 0.08);\nbackdrop-filter: blur(12px);\nborder: 1px solid rgba(255, 255, 255, 0.16);\nborder-radius: ${1:16px};'],
      ['keyframes', 'CSS @keyframes Animation', '@keyframes ${1:fadeSlide} {\n\tfrom { opacity: 0; transform: translateY(8px); }\n\tto { opacity: 1; transform: translateY(0); }\n}'],
    ];
    for (const [label, detail, tpl] of cssSnippets) {
      list.push(snippetCompletion(tpl, { label, detail: `CSS Pro · ${detail}`, type: 'snippet', boost: 24 }));
    }
  }

  if (
    installedExtensions['vue-svelte-snippets'] === true &&
    ['vue', 'nuxt', 'svelte', 'sveltekit'].includes(l)
  ) {
    const vsSnippets = [
      ['vsetup', 'Vue 3 <script setup>', '<script setup>\nimport { ref } from "vue";\nconst ${1:count} = ref(${2:0});\n</script>\n\n<template>\n\t<button @click="${1:count}++">{{ ${1:count} }}</button>\n</template>'],
      ['vref', 'Vue 3 ref()', 'const ${1:state} = ref(${2:null});'],
      ['sveltecmp', 'Svelte Reactive Component', '<script>\n\tlet ${1:count} = 0;\n</script>\n\n<button on:click={() => ${1:count} += 1}>\n\tCount: {${1:count}}\n</button>'],
    ];
    for (const [label, detail, tpl] of vsSnippets) {
      list.push(snippetCompletion(tpl, { label, detail: `Vue/Svelte · ${detail}`, type: 'snippet', boost: 24 }));
    }
  }

  if (
    installedExtensions['node-express-pack'] === true &&
    ['js', 'ts', 'express', 'nestjs', 'hono', 'bun', 'deno'].includes(l)
  ) {
    const nodeSnippets = [
      ['exapp', 'Express REST API Server', 'import express from "express";\nconst app = express();\napp.use(express.json());\n\napp.get("/api/health", (req, res) => {\n\tres.json({ ok: true });\n});\n\napp.listen(3000, () => console.log("Server ready"));'],
      ['exroute', 'Express GET/POST Route', 'app.${1:get}("/api/${2:items}", async (req, res) => {\n\ttry {\n\t\tres.json({ data: [] });\n\t} catch (err) {\n\t\tres.status(500).json({ error: err.message });\n\t}\n});'],
      ['fetchpost', 'Async Fetch POST JSON', 'const res = await fetch("${1:/api/submit}", {\n\tmethod: "POST",\n\theaders: { "Content-Type": "application/json" },\n\tbody: JSON.stringify(${2:payload}),\n});\nconst data = await res.json();'],
    ];
    for (const [label, detail, tpl] of nodeSnippets) {
      list.push(snippetCompletion(tpl, { label, detail: `Node/Express · ${detail}`, type: 'snippet', boost: 23 }));
    }
  }

  if (
    installedExtensions['cpp-dsa-pack'] === true &&
    ['c', 'cpp', 'java'].includes(l)
  ) {
    const dsaSnippets = [
      ['cppmain', 'C++ Standard Starter', '#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n\t${1:// code here}\n\treturn 0;\n}'],
      ['fastio', 'C++ Fast I/O', 'ios::sync_with_stdio(false);\ncin.tie(nullptr);'],
      ['binarysearch', 'Binary Search Template', 'int lo = 0, hi = (int)${1:arr}.size() - 1;\nwhile (lo <= hi) {\n\tint mid = lo + (hi - lo) / 2;\n\tif (${1:arr}[mid] == ${2:target}) return mid;\n\tif (${1:arr}[mid] < ${2:target}) lo = mid + 1;\n\telse hi = mid - 1;\n}'],
      ['jmain', 'Java Main Class', 'public class Main {\n\tpublic static void main(String[] args) {\n\t\tSystem.out.println("${1:Hello World}");\n\t}\n}'],
    ];
    for (const [label, detail, tpl] of dsaSnippets) {
      list.push(snippetCompletion(tpl, { label, detail: `DSA Pack · ${detail}`, type: 'snippet', boost: 24 }));
    }
  }

  if (isAiExtensionInstalled(installedExtensions)) {
    const aiSnippets = [];
    if (['js', 'jsx', 'ts', 'tsx', 'nextjs'].includes(l)) {
      aiSnippets.push(
        ['copilot-api', 'GitHub Copilot ✨ Async API Helper', 'async function fetchData(url) {\n\tconst res = await fetch(url);\n\tif (!res.ok) throw new Error("Request failed");\n\treturn res.json();\n}'],
        ['copilot-component', 'GitHub Copilot ✨ Interactive UI Component', 'export function CopilotCard({ title = "Title" }) {\n\tconst [active, setActive] = useState(true);\n\treturn (\n\t\t<div className="p-4 rounded-xl border">\n\t\t\t<h3>{title}</h3>\n\t\t\t<button onClick={() => setActive(!active)}>{active ? "On" : "Off"}</button>\n\t\t</div>\n\t);\n}'],
        ['copilot-debounce', 'GitHub Copilot ✨ Debounce Helper', 'function debounce(fn, delay = 300) {\n\tlet timer;\n\treturn (...args) => {\n\t\tclearTimeout(timer);\n\t\ttimer = setTimeout(() => fn(...args), delay);\n\t};\n}']
      );
    } else if (['html', 'tailwind', 'bootstrap'].includes(l)) {
      aiSnippets.push(
        ['copilot-section', 'GitHub Copilot ✨ Responsive Card Grid', '<section style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:16px;padding:24px">\n\t<article style="padding:16px;border-radius:12px;border:1px solid #334155">\n\t\t<h3>${1:Feature Title}</h3>\n\t\t<p>${2:Description generated with Copilot}</p>\n\t</article>\n</section>'],
        ['copilot-form', 'GitHub Copilot ✨ Accessible Form', '<form onsubmit="event.preventDefault();alert(\'Submitted!\')" style="display:grid;gap:12px;max-width:420px">\n\t<input type="text" required placeholder="${1:Name}" />\n\t<input type="email" required placeholder="email@example.com" />\n\t<button type="submit">${2:Submit}</button>\n</form>']
      );
    } else if (['python', 'fastapi', 'django', 'flask'].includes(l)) {
      aiSnippets.push(
        ['copilot-py-class', 'GitHub Copilot ✨ Data Model + Helper', 'from dataclasses import dataclass\n\n@dataclass\nclass ${1:Item}:\n\tname: str\n\tscore: int = 100\n\ndef summary(items):\n\treturn [i.name for i in items if i.score >= 50]']
      );
    } else if (['sql', 'postgresql', 'mysql', 'sqlite', 'duckdb'].includes(l)) {
      aiSnippets.push(
        ['copilot-sql-rank', 'GitHub Copilot ✨ Top Ranked Query', 'WITH ranked AS (\n\tSELECT *, ROW_NUMBER() OVER (ORDER BY score DESC) AS rn\n\tFROM ${1:users}\n)\nSELECT * FROM ranked WHERE rn <= 10;']
      );
    }
    for (const [label, detail, tpl] of aiSnippets) {
      list.push(snippetCompletion(tpl, { label, detail, type: 'snippet', boost: 30 }));
    }
  }

  return list;
}

export default function CodeEditorPane({
  value,
  onChange,
  lang,
  files,
  theme,
  editorThemeId = 'default',
  installedExtensions = {},
  fontSize,
  tabSize,
  wordWrap,
  showMinimap = true,
  enableFlashcards = true,
  onSaveFlashcard,
  onCursorChange,
  onFocusChange,
  editorRefOut,
  onRunShortcut,
  remoteCursors = [],
}) {
  const { locale, t } = useI18n();
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [minimapViewport, setMinimapViewport] = useState({ firstVisibleLine: 1, lastVisibleLine: 30 });
  const [activeLine, setActiveLine] = useState(1);
  const [colorPickerState, setColorPickerState] = useState(null);
  const config = useMemo(() => getMobileBarConfig(lang), [lang]);
  const viewRef = useRef(null);
  const scrollCleanupRef = useRef(null);
  const rafRef = useRef(null);
  const filesRef = useRef(files);
  filesRef.current = files;
  const cursorCbRef = useRef(onCursorChange);
  cursorCbRef.current = onCursorChange;
  const focusCbRef = useRef(onFocusChange);
  focusCbRef.current = onFocusChange;
  const runCbRef = useRef(onRunShortcut);
  runCbRef.current = onRunShortcut;
  const saveFlashcardCbRef = useRef(onSaveFlashcard);
  saveFlashcardCbRef.current = onSaveFlashcard;
  const colorPickerRangeRef = useRef(null);
  const colorPickRef = useRef(null);
  colorPickRef.current = ({ from, to, rawText, rect }) => {
    const parsed = parseColorToken(rawText);
    if (!parsed) return;
    colorPickerRangeRef.current = { from, to };
    setColorPickerState({
      openSeq: Date.now(),
      from,
      to,
      rawText,
      hex: parsed.hex,
      alpha: parsed.alpha,
      format: parsed.format,
      top: Math.min(window.innerHeight - 240, Math.max(12, (rect?.bottom || 120) + 6)),
      left: Math.min(window.innerWidth - 260, Math.max(12, rect?.left || 80)),
    });
  };

  const minimapDiagnostics = useMemo(
    () => diagnose(typeof value === 'string' ? value : '', lang, locale),
    [value, lang, locale]
  );

  const scheduleViewportSync = useCallback((view) => {
    if (!view || typeof requestAnimationFrame === 'undefined') return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      const scrollDOM = view.scrollDOM;
      if (!scrollDOM) return;
      const doc = view.state.doc;
      const topBlock = view.lineBlockAtHeight(Math.max(0, scrollDOM.scrollTop));
      const bottomY = Math.max(scrollDOM.scrollTop + 1, scrollDOM.scrollTop + scrollDOM.clientHeight - 4);
      const bottomBlock = view.lineBlockAtHeight(bottomY);
      const firstVisibleLine = doc.lineAt(topBlock.from).number;
      const lastVisibleLine = doc.lineAt(bottomBlock.to).number;
      setMinimapViewport((prev) =>
        prev.firstVisibleLine === firstVisibleLine && prev.lastVisibleLine === lastVisibleLine
          ? prev
          : { firstVisibleLine, lastVisibleLine }
      );
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      scrollCleanupRef.current?.();
    };
  }, []);

  const customThemeBundle = useMemo(
    () => buildCustomEditorThemeAndHighlight(EDITOR_THEMES[editorThemeId]),
    [editorThemeId]
  );

  const extensions = useMemo(() => {
    const autoClose = installedExtensions['auto-close-tags'] !== false;
    const langExt = getLangExtension(lang, autoClose);
    const baseCompletionSource = createLanguageCompletionSource(lang, filesRef);
    const packSnippets = getMarketplaceSnippetCompletions(lang, installedExtensions);
    const pathIntellisenseEnabled = installedExtensions['path-intellisense'] !== false;
    const completionSource = (context) => {
      const pathCompletions = [];
      if (pathIntellisenseEnabled) {
        const pathMatch = context.matchBefore(/['"]\.{0,2}\/[\w./-]*$/);
        if (pathMatch) {
          const quote = pathMatch.text[0];
          const allPaths = Object.keys(filesRef.current || {});
          for (const p of allPaths) {
            pathCompletions.push({
              label: `${quote}./${p}`,
              apply: `${quote}./${p}`,
              detail: 'Workspace File (Path Intellisense)',
              type: 'file',
              boost: 35,
            });
          }
          if (pathCompletions.length > 0) {
            return {
              from: pathMatch.from,
              options: pathCompletions,
              validFor: /^['"][\w./-]*$/,
            };
          }
        }
      }

      const res = baseCompletionSource(context);
      if (packSnippets.length === 0) return res;
      if (!res) {
        const word = context.matchBefore(/[\w.-]+/);
        if (!word && !context.explicit) return null;
        return {
          from: word ? word.from : context.pos,
          options: packSnippets,
          validFor: /^[\w.-]*$/,
        };
      }
      return {
        ...res,
        options: [...packSnippets, ...(res.options || [])],
      };
    };

    const localLinter = linter(
      (view) => {
        const text = view.state.doc.toString();
        const issues = diagnose(text, lang, locale);
        const totalLines = view.state.doc.lines;
        return issues.map((item) => {
          const lineNum = Math.min(Math.max(1, item.line || 1), totalLines);
          const lineInfo = view.state.doc.line(lineNum);
          return {
            from: lineInfo.from,
            to: Math.max(lineInfo.from, lineInfo.to),
            severity: item.severity === 'warning' ? 'warning' : 'error',
            message: `${item.why} — ${item.fix}`,
          };
        });
      },
      { delay: 350 }
    );

    const exts = [
      langExt,
      EditorState.languageData.of(() => [{ autocomplete: completionSource }]),
      autocompletion({
        activateOnTyping: true,
        activateOnTypingDelay: 80,
        icons: true,
        maxRenderedOptions: 25,
        closeOnBlur: true,
        defaultKeymap: true,
      }),
      syntaxHighlighting(
        customThemeBundle
          ? customThemeBundle.highlightStyle
          : theme === 'dark'
            ? darkHighlightStyle
            : lightHighlightStyle
      ),
      indentUnit.of(' '.repeat(tabSize)),
      createIndentGuides(tabSize),
      search({ top: true }),
      highlightSelectionMatches({ minSelectionLength: 2, wholeWords: true }),
      lintGutter(),
      localLinter,
      keymap.of([
        { key: 'Tab', run: (view) => acceptCompletion(view) || nextSnippetField(view) },
        { key: 'Shift-Tab', run: (view) => prevSnippetField(view) },
        indentWithTab,
        { key: 'Ctrl-Space', run: startCompletion },
        { key: 'Mod-d', run: selectNextOccurrence, preventDefault: true },
        { key: 'Mod-Shift-l', run: selectSelectionMatches, preventDefault: true },
        { key: 'Alt-ArrowUp', run: moveLineUp, preventDefault: true },
        { key: 'Alt-ArrowDown', run: moveLineDown, preventDefault: true },
        { key: 'Shift-Alt-ArrowUp', run: copyLineUp, preventDefault: true },
        { key: 'Shift-Alt-ArrowDown', run: copyLineDown, preventDefault: true },
        { key: 'Mod-Shift-k', run: deleteLine, preventDefault: true },
        { key: 'Mod-/', run: toggleComment, preventDefault: true },
        ...searchKeymap,
        ...lintKeymap,
        {
          key: 'Mod-Enter',
          run: () => {
            runCbRef.current?.();
            return true;
          },
        },
      ]),
      EditorView.scrollMargins.of(() => ({ top: 24, bottom: 32 })),
      EditorView.domEventHandlers({
        focus: () => {
          focusCbRef.current?.(true);
        },
        blur: () => {
          focusCbRef.current?.(false);
        },
      }),
      EditorView.updateListener.of((update) => {
        if (update.selectionSet || update.docChanged) {
          const mainSel = update.state.selection.main;
          const head = mainSel.head;
          const line = update.state.doc.lineAt(head);
          const selected = Math.abs(mainSel.to - mainSel.from);
          setActiveLine(line.number);
          cursorCbRef.current?.({
            line: line.number,
            col: head - line.from + 1,
            anchor: mainSel.anchor,
            head: mainSel.head,
            selected,
            lines: update.state.doc.lines,
          });
        }
        if (update.docChanged || update.viewportChanged || update.geometryChanged) {
          scheduleViewportSync(update.view);
        }
      }),
      remoteCursorsField,
      EditorView.theme({
        '&': { fontSize: `${fontSize}px`, height: '100%' },
        '.cm-scroller': { fontSize: `${fontSize}px` },
      }),
    ];

    if (installedExtensions['color-highlight'] !== false) {
      exts.push(createColorDecoratorExtension(colorPickRef));
    }

    if (installedExtensions['rainbow-brackets'] !== false) {
      exts.push(createRainbowBracketsExtension());
    }

    if (installedExtensions['indent-rainbow'] === true) {
      exts.push(createIndentRainbowExtension(tabSize));
    }

    if (installedExtensions['todo-highlight'] !== false) {
      exts.push(createTodoHighlightExtension());
    }

    if (installedExtensions['error-lens'] !== false) {
      exts.push(createErrorLensExtension(lang, locale));
    }

    if (wordWrap) {
      exts.push(EditorView.lineWrapping);
    }

    if (enableFlashcards) {
      const flashcardHover = hoverTooltip(
        (view, pos) => {
          const doc = view.state.doc;
          const line = doc.lineAt(pos);
          const offset = pos - line.from;
          const text = line.text;
          let start = offset;
          let end = offset;
          while (start > 0 && /[a-zA-Z0-9_$-]/.test(text[start - 1])) start--;
          while (end < text.length && /[a-zA-Z0-9_$-]/.test(text[end])) end++;
          const word = text.slice(start, end);
          if (!word || word.length < 2) return null;
          const card = lookupContextualFlashcard(word, lang, locale);
          if (!card) return null;
          return {
            pos: line.from + start,
            end: line.from + end,
            above: true,
            create() {
              const dom = document.createElement('div');
              dom.dir = locale === 'en' ? 'ltr' : 'rtl';
              dom.style.maxWidth = '300px';
              dom.style.padding = '10px 12px';
              dom.style.borderRadius = '10px';
              dom.style.background = '#0f172a';
              dom.style.color = '#f8fafc';
              dom.style.border = '1px solid #334155';
              dom.style.boxShadow = '0 10px 25px rgba(0,0,0,0.35)';
              dom.style.fontFamily = 'system-ui, sans-serif';
              dom.style.fontSize = '12px';
              dom.style.lineHeight = '1.5';

              const hdr = document.createElement('div');
              hdr.style.display = 'flex';
              hdr.style.alignItems = 'center';
              hdr.style.justifyContent = 'space-between';
              hdr.style.gap = '8px';
              hdr.style.marginBottom = '6px';

              const titleEl = document.createElement('strong');
              titleEl.textContent = card.title;
              titleEl.style.color = '#38bdf8';
              titleEl.style.fontFamily = 'ui-monospace, monospace';
              hdr.appendChild(titleEl);

              if (saveFlashcardCbRef.current) {
                const saveBtn = document.createElement('button');
                saveBtn.type = 'button';
                saveBtn.textContent = locale === 'en' ? 'Save Card' : 'حفظ للمراجعة';
                saveBtn.style.border = '1px solid #0284c7';
                saveBtn.style.background = '#0284c7';
                saveBtn.style.color = '#ffffff';
                saveBtn.style.borderRadius = '6px';
                saveBtn.style.padding = '2px 8px';
                saveBtn.style.fontSize = '11px';
                saveBtn.style.fontWeight = '600';
                saveBtn.style.cursor = 'pointer';
                saveBtn.onclick = (ev) => {
                  ev.preventDefault();
                  ev.stopPropagation();
                  saveFlashcardCbRef.current?.(card);
                  saveBtn.textContent = locale === 'en' ? 'Saved ✓' : 'تم الحفظ ✓';
                  saveBtn.style.background = '#10b981';
                  saveBtn.style.borderColor = '#10b981';
                };
                hdr.appendChild(saveBtn);
              }
              dom.appendChild(hdr);

              const sumEl = document.createElement('div');
              sumEl.textContent = card.summary;
              sumEl.style.color = '#e2e8f0';
              dom.appendChild(sumEl);

              if (card.example) {
                const pre = document.createElement('pre');
                pre.dir = 'ltr';
                pre.textContent = card.example;
                pre.style.margin = '6px 0 0';
                pre.style.padding = '6px 8px';
                pre.style.borderRadius = '6px';
                pre.style.background = '#020617';
                pre.style.border = '1px solid #1e293b';
                pre.style.color = '#a5f3fc';
                pre.style.fontSize = '11px';
                pre.style.fontFamily = 'ui-monospace, monospace';
                pre.style.whiteSpace = 'pre-wrap';
                dom.appendChild(pre);
              }

              return { dom };
            },
          };
        },
        { hoverTime: 320 }
      );
      exts.push(flashcardHover);
    }

    return exts;
  }, [
    lang,
    locale,
    theme,
    customThemeBundle,
    installedExtensions,
    fontSize,
    tabSize,
    wordWrap,
    enableFlashcards,
    scheduleViewportSync,
  ]);

  useEffect(() => {
    if (editorRefOut) {
      editorRefOut.current = {
        openFind: () => {
          if (viewRef.current) {
            viewRef.current.focus();
            openSearchPanel(viewRef.current);
          }
        },
        jumpToLine: (lineNum) => {
          const v = viewRef.current;
          if (!v) return;
          const safe = Math.min(Math.max(1, lineNum || 1), v.state.doc.lines);
          const line = v.state.doc.line(safe);
          v.dispatch({
            selection: { anchor: line.from },
            effects: EditorView.scrollIntoView(line.from, { y: 'center' }),
          });
          v.focus();
        },
        focus: () => viewRef.current?.focus(),
        blur: () => viewRef.current?.contentDOM?.blur(),
        triggerAutocomplete: () => {
          const v = viewRef.current;
          if (!v) return;
          v.focus();
          startCompletion(v);
        },
        undo: () => {
          const v = viewRef.current;
          if (!v) return;
          undo(v);
          v.focus();
        },
        redo: () => {
          const v = viewRef.current;
          if (!v) return;
          redo(v);
          v.focus();
        },
        toggleComment: () => {
          const v = viewRef.current;
          if (!v) return;
          toggleComment(v);
          v.focus();
        },
        indent: () => {
          const v = viewRef.current;
          if (!v) return;
          indentMore(v);
          v.focus();
        },
        moveCursor: (delta) => {
          const v = viewRef.current;
          if (!v) return;
          const { head } = v.state.selection.main;
          const next = Math.min(Math.max(0, head + delta), v.state.doc.length);
          v.dispatch({
            selection: { anchor: next },
            effects: EditorView.scrollIntoView(next),
          });
          v.focus();
        },
        insertSymbol: (sym) => {
          const v = viewRef.current;
          if (!v) return;
          const { from, to } = v.state.selection.main;
          const paired = from === to && PAIR_MAP[sym];
          if (paired) {
            v.dispatch({
              changes: { from, to, insert: paired },
              selection: { anchor: from + 1 },
              effects: EditorView.scrollIntoView(from + 1),
            });
          } else {
            v.dispatch({
              changes: { from, to, insert: sym },
              selection: { anchor: from + sym.length },
              effects: EditorView.scrollIntoView(from + sym.length),
            });
          }
          v.focus();
        },
        insertSnippet: (tpl) => {
          const v = viewRef.current;
          if (!v) return;
          const { from, to } = v.state.selection.main;
          const fn = snippet(tpl);
          fn(v, null, from, to);
          v.focus();
        },
        getCursorLineInfo: () => {
          const v = viewRef.current;
          if (!v) return { line: 1, text: '' };
          const head = v.state.selection.main.head;
          const line = v.state.doc.lineAt(head);
          return { line: line.number, text: line.text };
        },
        insertBelowLine: (lineNum, textToInsert) => {
          const v = viewRef.current;
          if (!v || !textToInsert) return;
          const safe = Math.min(Math.max(1, lineNum || 1), v.state.doc.lines);
          const line = v.state.doc.line(safe);
          const indentMatch = line.text.match(/^(\s*)/);
          const indent = indentMatch ? indentMatch[1] : '';
          const indentedBlock = String(textToInsert)
            .split('\n')
            .map((l) => (l ? `${indent}${l}` : l))
            .join('\n');
          v.dispatch({
            changes: { from: line.to, to: line.to, insert: `\n${indentedBlock}` },
            effects: EditorView.scrollIntoView(line.to, { y: 'center' }),
          });
          v.focus();
        },
      };
    }
    return () => {
      if (editorRefOut) editorRefOut.current = null;
    };
  }, [editorRefOut]);

  // Apply external/remote document updates incrementally with minimal splice + selection remapping
  // BEFORE @uiw/react-codemirror's full-replace effect fires, preventing cursor jumps during collaboration.
  useLayoutEffect(() => {
    const v = viewRef.current;
    if (!v) return;
    const nextStr = typeof value === 'string' ? value : '';
    const currentStr = v.state.doc.toString();
    if (currentStr === nextStr) return;

    const diff = computeMinimalTextChange(currentStr, nextStr);
    if (!diff) return;
    const sel = v.state.selection.main;
    const nextAnchor = Math.max(0, Math.min(nextStr.length, remapOffsetAcrossChange(sel.anchor, diff, 1)));
    const nextHead = Math.max(0, Math.min(nextStr.length, remapOffsetAcrossChange(sel.head, diff, 1)));

    v.dispatch({
      changes: diff,
      selection: { anchor: nextAnchor, head: nextHead },
      annotations: remoteSyncAnnotation.of(true),
    });
  }, [value]);

  useEffect(() => {
    const v = viewRef.current;
    if (!v) return;
    v.dispatch({
      effects: setRemoteCursorsEffect.of(Array.isArray(remoteCursors) ? remoteCursors : []),
    });
  }, [remoteCursors]);

  const handleEditorChange = useCallback(
    (nextVal, viewUpdate) => {
      if (viewUpdate?.transactions?.some((tr) => tr.annotation(remoteSyncAnnotation))) {
        return;
      }
      onChange?.(nextVal, viewUpdate);
    },
    [onChange]
  );

  return (
    <div
      className="h-full w-full overflow-hidden bg-white dark:bg-[#1e1e1e] flex flex-col"
      dir="ltr"
    >
      {showShortcuts && (
        <div className="shrink-0 bg-[#f3f3f3] dark:bg-[#1e1e1e] border-b border-[#dcdcdc] dark:border-[#333333] p-1.5 flex items-center justify-between gap-2 z-10 select-none">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            <span className="text-[11px] font-semibold text-[#007acc] dark:text-sky-400 px-1 whitespace-nowrap">
              {t('shortcutsPrefix', lang.toUpperCase())}
            </span>
            {config.symbols.map((sym) => (
              <button
                key={sym}
                type="button"
                onClick={() => {
                  editorRefOut?.current?.insertSymbol?.(sym);
                }}
                className="h-6 min-w-[26px] px-1 rounded bg-white dark:bg-[#2d2d2d] border border-[#cecece] dark:border-[#3c3c3c] text-[#333333] dark:text-[#cccccc] font-mono text-xs font-semibold shrink-0 hover:bg-[#007acc] hover:text-white transition-colors"
              >
                {sym}
              </button>
            ))}
            {config.quickItems.slice(0, 10).map((item) => (
              <button
                key={item.label}
                type="button"
                title={item.detail}
                onClick={() => {
                  editorRefOut?.current?.insertSnippet?.(item.tpl);
                }}
                className="h-6 px-1.5 rounded font-mono text-[11px] font-medium bg-white dark:bg-[#2d2d2d] border border-[#cecece] dark:border-[#3c3c3c] text-[#333333] dark:text-[#cccccc] hover:bg-[#007acc] hover:text-white whitespace-nowrap shrink-0 transition-colors"
              >
                {item.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setShowShortcuts(false)}
            title={t('hideShortcutsTitle')}
            className="p-1 rounded text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-800 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      <div className="flex-1 min-h-0 flex overflow-hidden">
        <div className="flex-1 min-w-0 min-h-0">
          <CodeMirror
            value={typeof value === 'string' ? value : ''}
            height="100%"
            className="h-full"
            theme={
              customThemeBundle
                ? customThemeBundle.editorTheme
                : theme === 'dark'
                  ? darkEditorTheme
                  : lightEditorTheme
            }
            extensions={extensions}
            onChange={handleEditorChange}
            onCreateEditor={(view) => {
              viewRef.current = view;
              scrollCleanupRef.current?.();
              const onScroll = () => scheduleViewportSync(view);
              view.scrollDOM.addEventListener('scroll', onScroll, { passive: true });
              scrollCleanupRef.current = () => {
                view.scrollDOM?.removeEventListener('scroll', onScroll);
              };
              if (Array.isArray(remoteCursors) && remoteCursors.length > 0) {
                view.dispatch({ effects: setRemoteCursorsEffect.of(remoteCursors) });
              }
              scheduleViewportSync(view);
            }}
          basicSetup={{
            lineNumbers: true,
            highlightActiveLineGutter: true,
            highlightSpecialChars: true,
            history: true,
            foldGutter: true,
            drawSelection: true,
            dropCursor: true,
            allowMultipleSelections: true,
            indentOnInput: true,
            syntaxHighlighting: false,
            bracketMatching: true,
            closeBrackets: true,
            autocompletion: false,
            rectangularSelection: true,
            crosshairCursor: true,
            highlightActiveLine: true,
            highlightSelectionMatches: true,
            closeBracketsKeymap: true,
            defaultKeymap: true,
            searchKeymap: true,
            historyKeymap: true,
            foldKeymap: true,
            completionKeymap: true,
            lintKeymap: true,
            tabSize,
          }}
        />
        </div>
        {showMinimap && (
          <CodeMinimap
            code={typeof value === 'string' ? value : ''}
            theme={theme}
            editorThemeId={editorThemeId}
            viewport={minimapViewport}
            activeLine={activeLine}
            diagnostics={minimapDiagnostics}
            onScrollToRatio={(ratio) => {
              const v = viewRef.current;
              if (!v?.scrollDOM) return;
              const maxScroll = Math.max(0, v.scrollDOM.scrollHeight - v.scrollDOM.clientHeight);
              v.scrollDOM.scrollTop = Math.round(ratio * maxScroll);
              scheduleViewportSync(v);
            }}
            onWheelScroll={(deltaY) => {
              const v = viewRef.current;
              if (!v?.scrollDOM) return;
              v.scrollDOM.scrollTop += deltaY;
            }}
          />
        )}
      </div>

      {/* Authentic VS Code Color Picker Widget */}
      <VsCodeColorPicker
        colorPickerState={colorPickerState}
        isDark={theme === 'dark'}
        isEn={locale === 'en'}
        onClose={() => {
          colorPickerRangeRef.current = null;
          setColorPickerState(null);
        }}
        onChangeColor={({ hex, alpha, format }) => {
          const activeRange = colorPickerRangeRef.current || colorPickerState;
          if (!activeRange) return;
          const nextText = formatColorToken(hex, alpha, format);
          const v = viewRef.current;
          if (v) {
            const maxLen = v.state.doc.length;
            const safeFrom = Math.min(activeRange.from, maxLen);
            const safeTo = Math.min(activeRange.to, maxLen);
            const nextTo = safeFrom + nextText.length;
            colorPickerRangeRef.current = { from: safeFrom, to: nextTo };
            v.dispatch({
              changes: { from: safeFrom, to: safeTo, insert: nextText },
            });
          }
        }}
      />
    </div>
  );
}
