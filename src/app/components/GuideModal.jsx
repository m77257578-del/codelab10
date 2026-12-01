'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Blocks,
  BookOpen,
  CheckCircle2,
  Code2,
  FolderTree,
  GraduationCap,
  Layers,
  Link2,
  Maximize2,
  Minimize2,
  Puzzle,
  Search,
  Settings,
  Sparkles,
  Terminal,
  Triangle,
  X,
} from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';

function buildGuideSections(locale, langCount) {
  const isEn = locale === 'en';

  if (isEn) {
    return [
      {
        id: 'layout',
        icon: Layers,
        title: '1. Workspace Layout & Modes',
        summary: 'Understand the full IDE layout, top mode switchers, Activity Bar, and every docked panel.',
        cards: [
          {
            heading: 'Top Header Modes & Fixed IDE Layout',
            badge: 'Editor · Projects · Levels · W3 Book',
            points: [
              'Header mode tabs: Switch seamlessly between the Code Editor, Real-World Capstone Projects, Progressive Mastery Levels, and the W3Schools Interactive Reference Book.',
              `Leftmost edge (Activity Bar): Quick icon strip to toggle Files, Search, ${langCount} Languages, Templates, VS Code Marketplace, AI & Learning Plugins, Terminal, Problems, Dependency Graph, GitHub, Command Palette, Guide, and Settings.`,
              'Left sidebar (File Explorer): Shows your project folders, files, media assets, Git status badges (M/A), and local upload/export controls.',
              'Center & Right panes: Multi-tab Split Editor with a real scaled-text Code Minimap, Bottom Dock (Terminal / Console / Problems), and the Live Preview / Web Code / Embed URL pane.',
            ],
          },
          {
            heading: 'Workspace Toolbar & Status Bar',
            badge: 'Quick Controls',
            points: [
              'Toolbar: Toggle panels or Focus Mode, open Marketplace & CDN Packages, Pomodoro countdown badge, import Folders or ZIP, export ZIP or JSON backup, sync GitHub, deploy to Vercel, Find/Format code, Split Screen, and toggle Dark/Light UI or Arabic/English.',
              'Bottom Status Bar: Displays connected GitHub branch & changes, active Editor Theme, Pomodoro timer, cursor Ln/Col, Tab spaces, active language, and clickable Problems count.',
            ],
          },
        ],
        actions: [
          { id: 'toggle-explorer', label: 'Toggle File Explorer' },
          { id: 'toggle-preview', label: 'Toggle Live Preview' },
          { id: 'open-marketplace', label: 'Open Marketplace' },
        ],
      },
      {
        id: 'marketplace',
        icon: Blocks,
        title: '2. VS Code Marketplace, Themes & npm/CDN',
        summary: 'Install editor powerups, switch 8 real code color themes, add snippets, and install live npm/CDN libraries.',
        cards: [
          {
            heading: 'Real Editor Extensions & Color Themes',
            badge: 'VS Code Marketplace',
            points: [
              'Color Themes: Switch the editor live between VS Code Default+, Tokyo Night, Dracula Official, One Dark Pro, GitHub Dark Default, Monokai Pro, Catppuccin Mocha, and SynthWave ’84.',
              'Live CodeMirror Extensions: Toggle Error Lens (inline end-of-line diagnostics), Rainbow Brackets (nested () [] {} depth colors), TODO Highlight (TODO/FIXME/NOTE/HACK), Color Highlight & Picker, Prettier Formatter, Live Server HMR, and GitLens.',
              'Snippet & Language Packs: Enable ES7+ React Snippets (rafce, usf, uef, clg), Tailwind CSS IntelliSense, HTML5/Emmet, Python Pack, and SQL Explorer directly inside autocomplete.',
            ],
          },
          {
            heading: 'Live npm Registry & CDN Package Manager',
            badge: 'Install · Uninstall · package.json',
            points: [
              'Browse 32+ curated libraries (Tailwind CSS, Bootstrap, DaisyUI, Font Awesome, Lucide, React, Vue 3, Chart.js, Three.js, GSAP, Axios, Zod, Supabase, Socket.IO) or search the live npm registry.',
              'One click injects the proper <script>/<link> tag into index.html (or ESM import into JS/TS) and optionally updates package.json dependencies automatically.',
              '225+ External Libraries Hub: Unified Google Fonts studio with 88+ Arabic & English fonts, expanded 294+ Font Awesome / Material Symbols / Bootstrap Icons cheatsheets, direct CDN URLs, and HTML/CSS (@import)/JS linking guides.',
              'Uninstall any installed package cleanly in one click to remove its injected tags and package.json entry.',
            ],
          },
        ],
        actions: [
          { id: 'open-marketplace', label: 'Open Extensions Marketplace' },
          { id: 'open-marketplace-libraries', label: 'Browse 225+ Fonts, Icons & CDN Guide' },
          { id: 'open-marketplace-packages', label: 'Browse npm / CDN Store' },
        ],
      },
      {
        id: 'ai-plugins',
        icon: Puzzle,
        title: '3. AI Coach (9 Providers) & Learning Plugins',
        summary: 'Browser-direct BYOK AI across 9 providers including GitHub Copilot (no manual model picker) plus interactive debugging and study tools.',
        cards: [
          {
            heading: '9 AI Providers (incl. GitHub Copilot) — Automatic Model Selection',
            badge: 'Zero Server Load · Auto-Model',
            points: [
              'Connect your own API key from any of 9 providers: Google Gemini, OpenAI (ChatGPT), Anthropic Claude, GitHub Copilot, Groq Cloud, OpenRouter, Mistral AI, DeepSeek, or xAI (Grok). Keys are saved locally in your browser only.',
              'Never forced to pick a specific model: CodeLab detects your key prefix and automatically discovers & runs the best working model enabled on your key.',
              '4 AI Assistants: AI Auto-Fixer (explains & fixes errors in 1 click directly from Problems), Comment-to-Code (turns Arabic/English comments into code below the line), Code & Security Reviewer (instant offline XSS/eval/secret scan + deep AI review), and Unit Test Generator.',
            ],
          },
          {
            heading: 'Interactive Learning & Productivity Tools',
            badge: 'Visualizer · Diff · Flashcards · Pomodoro',
            points: [
              'Code Visualizer / Step Debugger: Execute JS/transpiled code step by step with Auto-Play, timeline scrubbing, live Memory Variables table, and loop timeout protection.',
              'Smart Diff Checker: Compare your code against a reference solution with color-coded LCS diffs, similarity score, and refactoring tips.',
              'Contextual Flashcards: Hover over any keyword or tag inside the editor to inspect its summary & example and save it to your review deck.',
              'Pomodoro & Coding Stats + Cross-Language Translator: Track daily lines written and active focus minutes with a 25m/5m/15m timer, and translate code across 300+ languages.',
            ],
          },
        ],
        actions: [
          { id: 'open-plugins', label: 'Open AI & Learning Plugins' },
          { id: 'open-marketplace-ai', label: 'Configure 9 AI Keys' },
        ],
      },
      {
        id: 'learning-modes',
        icon: GraduationCap,
        title: '4. Mastery Levels, Real Projects & W3 Book',
        summary: 'Structured progression with skip quizzes, real-world capstone previews, and an interactive W3Schools-style reference.',
        cards: [
          {
            heading: 'Mastery Levels & Quick Skip Quizzes',
            badge: 'Progressive Unlock + Read-Only Browse',
            points: [
              'Follow the full curriculum level by level: you cannot solve or unlock the next level until you pass your current frontier level.',
              'Want to jump ahead? Pass a Quick Skip Quiz on your current frontier level without opening explanations or hints to unlock the next level immediately.',
              'You can browse higher locked levels (e.g., view Level 40 while at Level 20) to inspect their contents in read-only mode, while solving remains locked until you reach them.',
            ],
          },
          {
            heading: 'Capstone Real Projects & Interactive W3 Book',
            badge: 'Live Outcome Preview',
            points: [
              'In Real-World Capstone Projects, users immediately see the live interactive rendered result in the Preview first rather than raw source code, and can open the full project in the IDE anytime.',
              'The W3 Book & 300-Language Reference provide searchable interactive syntax examples you can try directly inside the editor.',
            ],
          },
        ],
        actions: [
          { id: 'open-levels', label: 'Open Mastery Levels' },
          { id: 'open-projects', label: 'Open Capstone Projects' },
          { id: 'open-w3book', label: 'Open W3 Interactive Book' },
        ],
      },
      {
        id: 'editor',
        icon: Code2,
        title: '5. Pro Editor, Real-Code Minimap & Split Screen',
        summary: 'Authentic real-character minimap, IntelliSense, multi-cursor editing, media viewer, and split panes.',
        cards: [
          {
            heading: 'Editing, Real-Code Minimap & IntelliSense',
            badge: 'CodeMirror 6',
            points: [
              'Real Scaled-Code Minimap: Displays your actual syntax-highlighted source code scaled cleanly in miniature with active-line tracking, diagnostic markers, smooth scrolling, and a multi-line code preview on hover.',
              'Smart IntelliSense: Autocomplete pops up as you type or via Ctrl+Space across HTML, CSS, JS/TS scopes, workspace files/classes, and enabled Marketplace Snippet Packs.',
              'Multi-cursor & Line Shortcuts: Ctrl+D (next match), Ctrl+Shift+L (all matches), Alt+Up/Down (move line), Ctrl+/ (toggle comment), Ctrl+F (Find & Replace), and Prettier Format.',
            ],
          },
          {
            heading: 'Split Screen, Media Viewer & Mobile Bar',
            badge: 'Multi-Group',
            points: [
              'Click Split Screen (Ctrl+\\) to open editor groups side-by-side or stacked top/bottom with draggable dividers.',
              'Opening images, videos, or audio files opens the Media Viewer with 1-click insertion into index.html.',
              'On phones/tablets, the Mobile Coding Bar adds brackets, operators, snippets, undo/redo, and cursor arrows right above the keyboard.',
            ],
          },
        ],
        actions: [
          { id: 'split-editor', label: 'Split Editor Screen' },
          { id: 'open-palette', label: 'Command Palette (Ctrl+K)' },
        ],
      },
      {
        id: 'files',
        icon: FolderTree,
        title: '6. Files, Folders, Imports & Backups',
        summary: 'Create, organize, drag-and-drop, edit on local disk, and export ZIP or JSON workspace backups.',
        cards: [
          {
            heading: 'File Explorer & Quick Open',
            badge: 'Ctrl+P',
            points: [
              'Create files or nested paths (e.g. src/components/Card.jsx) and folders directly from the Explorer header.',
              'Hover any file to Open to Side, Rename, Duplicate, or Delete; click the workspace title to rename your project.',
              'Use the filter box or Ctrl+P (Quick Open) to jump to any file instantaneously.',
            ],
          },
          {
            heading: 'Drag & Drop, ZIP & JSON Backup',
            badge: 'ZIP · JSON · Local Disk',
            points: [
              'Drag & drop folders, code files, ZIP archives, or media straight into the File Explorer, or use Import Folder / Import ZIP.',
              'Use Open / Save buttons for direct local file access, Download ZIP to export a clean archive, or JSON Backup to snapshot/restore workspaces.',
            ],
          },
        ],
        actions: [
          { id: 'open-quick-open', label: 'Quick Open (Ctrl+P)' },
          { id: 'open-templates', label: 'Browse Starter Templates' },
        ],
      },
      {
        id: 'languages',
        icon: Sparkles,
        title: `7. ${langCount} Languages & Web Code Inspection`,
        summary: `Write, highlight, lint, and execute ${langCount} programming languages & frameworks in the browser.`,
        cards: [
          {
            heading: `${langCount} Supported Technologies`,
            badge: `${langCount} Languages`,
            points: [
              `Browse ${langCount} languages & frameworks across Web, Systems, Scripting, Data, AI/ML, DevOps, Mobile/GameDev, and Web3 with tailored icons and starter templates.`,
              'Web stack (HTML, CSS, SCSS, Less, JS, JSX, TS, TSX, Vue SFC, Svelte, Tailwind, Markdown, SVG) bundles live in the browser.',
              'Python (Pyodide + instant runner), SQL (interactive tables), PHP, Go, Rust, C/C++, Java, Ruby, Dart, Bash, and more run smoothly.',
            ],
          },
          {
            heading: 'Web Code Transpiler Tab',
            badge: 'Inspect Compiled Web Output',
            points: [
              'Switch to the "Web Code" tab inside the Preview header to view and copy the compiled HTML, CSS, and JS produced for your active file.',
            ],
          },
        ],
        actions: [
          { id: 'open-languages', label: `Browse All ${langCount} Languages` },
        ],
      },
      {
        id: 'preview-embed',
        icon: Link2,
        title: '8. Live Preview, Embed URL & Source Fetch',
        summary: 'Test responsive viewports, navigate local pages, embed external sites, and extract any website source code.',
        cards: [
          {
            heading: 'Live Preview & Simple Browser',
            badge: 'HMR + Responsive',
            points: [
              'Switch between Desktop, Tablet (768px), and Mobile (375px) viewports and navigate multi-page routes (/about, /contact) in the address bar.',
              'Live Server HMR updates styles and DOM cleanly as you edit.',
            ],
          },
          {
            heading: 'Embed Any URL & Fetch Website Source',
            badge: 'TrebEdit-Style Extractor',
            points: [
              'Switch to "Embed URL" or paste any web URL in the address bar to preview an external website right inside the IDE.',
              'Use "Get Source" to extract HTML, CSS, and JS from any public website, beautify it, or import it straight into your editor.',
            ],
          },
        ],
        actions: [
          { id: 'open-embed', label: 'Open Embed URL Mode' },
          { id: 'open-source-fetch', label: 'Get Website Source Code' },
        ],
      },
      {
        id: 'dock',
        icon: Terminal,
        title: '9. Terminal, Console, Problems & Graph',
        summary: 'Built-in virtual CLI terminal, preview console + JS REPL, diagnostics dock, code review, and dependency graph.',
        cards: [
          {
            heading: 'Integrated Terminal & Console',
            badge: 'Ctrl+`',
            points: [
              'Terminal: Run help, ls, cd, cat, touch, mkdir, rm, node <file>, python <file>, npm run build, lint, zip, and clear.',
              'Console: Captures console.log/warn/error and uncaught preview errors with an interactive JS REPL input.',
            ],
          },
          {
            heading: 'Problems Dock, AI Quick-Fix & Graph',
            badge: 'Static Analysis',
            points: [
              'Problems dock shows line-numbered errors across all files with a 1-click "AI Fix" trigger next to each error.',
              'Code Review scores project quality (A+ to D), and Dependency Graph visualizes imports across files and media.',
            ],
          },
        ],
        actions: [
          { id: 'open-terminal', label: 'Open Terminal' },
          { id: 'open-review', label: 'Open Code Review' },
          { id: 'open-graph', label: 'Open Dependency Graph' },
        ],
      },
      {
        id: 'deploy',
        icon: Triangle,
        title: '10. GitHub Sync, Vercel Deploy & PWA',
        summary: 'Sync with GitHub repositories, deploy rapidly to Vercel, and install CodeLab offline as a PWA.',
        cards: [
          {
            heading: 'GitHub & High-Speed Vercel Deployment',
            badge: 'OAuth / Token · SHA-1 Upload',
            points: [
              'GitHub Sync: Connect via OAuth or Personal Access Token, link/create repos, pull remote files, inspect M/A badges, and push commits.',
              'Vercel Deploy: SHA-1 deduplication + parallel uploads deploy static & web projects rapidly with 1-click "Embed in Preview" for the live URL.',
            ],
          },
          {
            heading: 'Offline Persistence, PWA & Keyboard Shortcuts',
            badge: 'IndexedDB · PWA',
            points: [
              'Workspaces auto-save locally in IndexedDB; install CodeLab as a Desktop/Mobile PWA via the Install button for offline coding.',
              'Core shortcuts: Ctrl+Enter (Run), Ctrl+K (Command Palette), Ctrl+P (Quick Open), Ctrl+B (Explorer), Ctrl+` (Terminal), Ctrl+\\ (Split), Ctrl+Shift+F (Focus).',
            ],
          },
        ],
        actions: [
          { id: 'open-github', label: 'Open GitHub Sync' },
          { id: 'open-vercel', label: 'Open Vercel Deploy' },
          { id: 'open-shortcuts', label: 'View All Shortcuts' },
          { id: 'open-export', label: 'Export / Download Project' },
        ],
      },
    ];
  }

  return [
    {
      id: 'layout',
      icon: Layers,
      title: '١. تخطيط الشاشة والأقسام الرئيسية',
      summary: 'تعرّف على واجهة محرر كود لاب الكاملة، التبديل بين أوضاع التعلم والبرمجة، وأماكن كل لوحة.',
      cards: [
        {
          heading: 'أوضاع الرأس وتوزيع مساحة العمل (يسار ← وسط ← يمين)',
          badge: 'المحرر · المشاريع · المستويات · كتاب W3',
          points: [
            'تبويبات الأوضاع في الأعلى: تنقّل فوراً بين المحرر الاحترافي، المشاريع الحقيقية (Capstone)، مسار المستويات التدريجي، وكتاب المرجع التفاعلي (W3 Book).',
            `أقصى اليسار (شريط الأنشطة Activity Bar): أيقونات سريعة للملفات، البحث، الـ ${langCount} لغة وتقنية، القوالب، متجر الإضافات والحزم (Marketplace)، مركز الذكاء والتعلم، الطرفية، المشكلات، خريطة الاعتماديات، GitHub، لوحة الأوامر، الدليل، والإعدادات.`,
            'العمود الجانبي (مستكشف الملفات File Explorer): شجرة المجلدات والملفات والوسائط مع شارات تغييرات Git (M/A) وأزرار الاستيراد والتصدير.',
            'في المنتصف واليمين: محرر الأكواد بتقسيم الشاشة مع الخريطة المصغّرة الحقيقية، اللوحة السفلية (الطرفية/الكونسول/المشكلات)، ولوحة المعاينة الحية وتضمين الروابط.',
          ],
        },
        {
          heading: 'شريط الأدوات وشريط الحالة الأزرق',
          badge: 'التحكم السريع',
          points: [
            'شريط الأدوات: إظهار/إخفاء اللوحات أو وضع التركيز، فتح المتجر وحزم CDN، عداد بومودورو الحي، استيراد مجلد أو ZIP، تنزيل ZIP أو نسخة JSON، مزامنة GitHub، النشر على Vercel، البحث، التنسيق، تقسيم الشاشة، وتبديل الوضع الداكن/الفاتح واللغة.',
            'شريط الحالة بالأسفل: يعرض فرع GitHub والتعديلات، سمة المحرر الحالية، مؤقت بومودورو، رقم السطر والعمود، المسافات البادئة، اللغة النشطة، وعدد المشكلات.',
          ],
        },
      ],
      actions: [
        { id: 'toggle-explorer', label: 'تبديل مستكشف الملفات' },
        { id: 'toggle-preview', label: 'تبديل المعاينة الحية' },
        { id: 'open-marketplace', label: 'فتح متجر الإضافات والحزم' },
      ],
    },
    {
      id: 'marketplace',
      icon: Blocks,
      title: '٢. متجر VS Code والسمات وحزم npm و CDN',
      summary: 'ثبّت إضافات المحرر الحقيقية وسمات الألوان وحزم الاختصارات ومكتبات npm/CDN بضغطة زر.',
      cards: [
        {
          heading: 'إضافات المحرر الحقيقية وسمات الألوان (VS Code Marketplace)',
          badge: 'سمات + فحص + اختصارات',
          points: [
            'سمات الألوان الحية: بدّل مظهر المحرر فوراً بين VS Code Default+ و Tokyo Night و Dracula Official و One Dark Pro و GitHub Dark و Monokai Pro و Catppuccin Mocha و SynthWave ’84.',
            'إضافات المحرر التفاعلية: فعّل أو عطّل Error Lens (عرض سبب الخطأ بنهاية السطر)، Rainbow Brackets (تلوين الأقواس المتداخلة)، TODO Highlight (تمييز TODO/FIXME/NOTE)، Color Highlight & Picker، منسق Prettier، Live Server HMR، و GitLens.',
            'حزم الاختصارات (Snippets): ES7+ React (rafce, usf, uef, clg)، Tailwind CSS IntelliSense، قوالب HTML5/Emmet، حزمة Python، واستعلامات SQL Explorer داخل الإكمال التلقائي.',
          ],
        },
        {
          heading: 'سوق حزم npm ومكتبات CDN السريع',
          badge: 'بحث npm مباشر + تثبيت وإزالة',
          points: [
            'يضم أكثر من 32 مكتبة جاهزة (Tailwind CSS, Bootstrap, DaisyUI, Font Awesome, Lucide, React, Vue 3, Chart.js, Three.js, GSAP, Axios, Zod, Supabase, Socket.IO) بالإضافة إلى بحث مباشر في سجل npm الحقيقي.',
            'بضغطة واحدة يُحقن وسم <script>/<link> في index.html أو جملة import في JS/TS مع خيار تحديث ملف package.json تلقائياً.',
            'دليل +225 مكتبة خارجية (الخطوط والأيقونات): متصفح متكامل يضم مكتبة Google Fonts الشاملة (+88 خطاً عربياً وإنجليزياً بمعاينة حية)، ولوحات أيقونات Font Awesome (+294 أيقونة) و Bootstrap Icons و Material Symbols للنسخ والإدراج بضغطة، مع روابط CDN وطرق الربط في HTML و CSS (@import) و JS.',
            'يدعم الإزالة الكاملة (Uninstall) لحذف وسوم المكتبة وإزالتها من package.json بنظافة تامة.',
          ],
        },
      ],
      actions: [
        { id: 'open-marketplace', label: 'فتح متجر الإضافات' },
        { id: 'open-marketplace-libraries', label: 'دليل +225 مكتبة (الخطوط والأيقونات)' },
        { id: 'open-marketplace-packages', label: 'فتح سوق حزم npm و CDN' },
      ],
    },
    {
      id: 'ai-plugins',
      icon: Puzzle,
      title: '٣. إضافات الذكاء الاصطناعي (9 نماذج) والتعلم التفاعلي',
      summary: 'أدوات ذكاء اصطناعي تعمل بـ 9 مزودين عالميين بينهم GitHub Copilot مع اختيار تلقائي للنموذج بدون تعقيد.',
      cards: [
        {
          heading: '9 نماذج ذكاء اصطناعي بمفتاحك الشخصي (بينها GitHub Copilot)',
          badge: 'اكتشاف تلقائي للنموذج',
          points: [
            'اختر من بين 9 مزودين: Google Gemini و OpenAI (ChatGPT) و Anthropic Claude و GitHub Copilot و Groq Cloud و OpenRouter و Mistral AI و DeepSeek و xAI (Grok). يُحفظ مفتاحك محلياً في متصفحك فقط.',
            'لا يلزمك اختيار نموذج معين: يتعرف النظام على نوع مفتاحك تلقائياً ويجرب النماذج المتاحة لمفتاحك ويشغّل أفضلها تلقائياً.',
            '٤ أدوات ذكاء: مُصلح الأخطاء التلقائي (Auto-Fixer بجانب كل خطأ)، محول التعليقات لكود (بالعربي أو الإنجليزي)، مراجع الكود والأمان (فحص XSS/eval/أسرار محلي + مراجعة ذكية)، ومولد اختبارات الوحدة (Unit Tests).',
          ],
        },
        {
          heading: 'أدوات التعلم والتدريب التفاعلي',
          badge: 'تتبع · مقارنة · بطاقات · بومودورو',
          points: [
            'متتبع تنفيذ الكود (Code Visualizer): شاهد الكود يتنفذ سطراً بسطر مع تغيّر قيم المتغيرات في الذاكرة ومخرجات الكونسول وحماية الحلقات اللانهائية.',
            'مقارن الحلول الذكي (Smart Diff): يقارن كودك بالحل النموذجي بالألوان مع نسبة التطابق ونصائح للاختصار.',
            'البطاقات التعليمية السريعة: مرر الماوس على أي كلمة أو وسم داخل المحرر ليظهر شرح ومثال فوري مع إمكانية الحفظ للمراجعة.',
            'مؤقت بومودورو وإحصائيات البرمجة + محول الأكواد بين 300 لغة (يدعم التحويل المحلي للويب والتحويل الذكي).',
          ],
        },
      ],
      actions: [
        { id: 'open-plugins', label: 'فتح مركز الإضافات والذكاء' },
        { id: 'open-marketplace-ai', label: 'إعداد مفاتيح الذكاء الـ 9' },
      ],
    },
    {
      id: 'learning-modes',
      icon: GraduationCap,
      title: '٤. المستويات المتدرجة، المشاريع الحقيقية، وكتاب W3',
      summary: 'مسار تعلم متكامل باختبارات القفز السريع، مشاريع حقيقية تعرض النتيجة النهائية أولاً، وكتاب مرجعي تفاعلي.',
      cards: [
        {
          heading: 'نظام المستويات التفاعلي واختبار التخطي السريع',
          badge: 'تدرج ذكي + تصفح مفتوح',
          points: [
            'لا يمكن حل المستوى التالي أو فتحه قبل اجتياز مستواك الحالي لضمان إتقان الأساسيات خطوة بخطوة.',
            'للمحترفين: يمكنك القفز للمستوى التالي فوراً إذا نجحت في «الاختبار السريع» للمستوى الحالي بدون رؤية الشرح أو التلميحات.',
            'حرية الاطلاع: لو كنت في المستوى 20 مثلاً يمكنك فتح وتصفح محتويات المستوى 40 للاطلاع على أفكاره، لكن تبقى أزرار الحل والتسليم مقفولة حتى تصل إليه.',
          ],
        },
        {
          heading: 'المشاريع الحقيقية (Capstone) وكتاب W3 التفاعلي',
          badge: 'عرض النتيجة النهائية أولاً',
          points: [
            'في قسم المشاريع الحقيقية: يرى المستخدم النتيجة النهائية التفاعلية في المعاينة أولاً بدلاً من الاضطرار لقراءة الأكواد الخام، مع إمكانية فتح المشروع كاملاً داخل المحرر للتعديل.',
            'كتاب W3 ومرجع اللغات يقدمان شروحات وأمثلة عملية قابلة للتشغيل الفوري.',
          ],
        },
      ],
      actions: [
        { id: 'open-levels', label: 'فتح مسار المستويات' },
        { id: 'open-projects', label: 'فتح المشاريع الحقيقية' },
        { id: 'open-w3book', label: 'فتح كتاب W3 التفاعلي' },
      ],
    },
    {
      id: 'editor',
      icon: Code2,
      title: '٥. المحرر الاحترافي، الخريطة الحقيقية المصغّرة، والتقسيم',
      summary: 'خريطة أكواد حقيقية تعرض الكود الفعلي مصغّراً، إكمال تلقائي ذكي، مؤشرات متعددة، وتقسيم شاشة.',
      cards: [
        {
          heading: 'الخريطة المصغّرة الحقيقية وأدوات الكتابة',
          badge: 'كود حقيقي مصغّر + CodeMirror 6',
          points: [
            'خريطة الأكواد الحقيقية (Real Code Minimap): تعرض نصوص وأسطر كودك الحقيقية مصغّرة بألوان السمة النشطة (وليس مستطيلات كرتونية) مع التمرير السلس ومعاينة متعددة الأسطر عند تمرير الماوس.',
            'الإكمال التلقائي (Ctrl+Space): يقترح الوسوم، خصائص CSS، دوال JS/TS، أصناف ملفات المشروع، واختصارات الحزم المثبتة من المتجر.',
            'تحرير متعدد المؤشرات: Ctrl+D للتكرار التالي، Ctrl+Shift+L لكل التكرارات، Alt+سهم أعلى/أسفل لتحريك السطر، Ctrl+/ للتعليق، Ctrl+F للبحث والاستبدال، وزر التنسيق (Prettier).',
          ],
        },
        {
          heading: 'تقسيم الشاشة، عارض الوسائط، وشريط الهاتف',
          badge: 'شاشات متعددة',
          points: [
            'اضغط «تقسيم الشاشة» (Ctrl+\\) لفتح عدة ملفات جنباً إلى جنب أو أعلى وأسفل مع مقبض سحب لتغيير الأحجام.',
            'عارض الوسائط يفتح الصور والفيديو والصوت مع زر لإدراج وسم HTML الخاص بها داخل index.html.',
            'على الموبايل والتابلت يظهر شريط اختصارات الكود السريع فوق لوحة المفاتيح.',
          ],
        },
      ],
      actions: [
        { id: 'split-editor', label: 'تقسيم شاشة المحرر' },
        { id: 'open-palette', label: 'فتح لوحة الأوامر (Ctrl+K)' },
      ],
    },
    {
      id: 'files',
      icon: FolderTree,
      title: '٦. إدارة الملفات والمجلدات والاستيراد والنسخ الاحتياطي',
      summary: 'إنشاء وسحب وإفلات المشاريع الكاملة والعمل على ملفات جهازك وتصدير ZIP أو JSON.',
      cards: [
        {
          heading: 'مستكشف الملفات والفتح السريع (Ctrl+P)',
          badge: 'شجرة كاملة',
          points: [
            'أنشئ ملفات أو مسارات متداخلة (مثل src/utils/app.ts) ومجلدات جديدة، أو أعد تسمية المشروع من أعلى المستكشف.',
            'مرر الماوس على أي ملف لفتحه في شاشة مقسمة، إعادة تسميته، تكراره، أو حذفه، واستخدم Ctrl+P للفتح السريع.',
          ],
        },
        {
          heading: 'السحب والإفلات والتصدير بصيغة ZIP و JSON',
          badge: 'ZIP · JSON · القرص المحلي',
          points: [
            'اسحب وأفلت مجلداً كاملاً أو ملف ZIP أو صوراً وفيديو داخل مستكشف الملفات، أو استخدم استيراد مجلد / استيراد ZIP.',
            'تتيح أزرار «فتح ملف» و«حفظ» العمل على ملفات جهازك مباشرة، مع إمكانية التنزيل كملف ZIP أو نسخة احتياطية JSON.',
          ],
        },
      ],
      actions: [
        { id: 'open-quick-open', label: 'الفتح السريع (Ctrl+P)' },
        { id: 'open-templates', label: 'تصفح القوالب الجاهزة' },
      ],
    },
    {
      id: 'languages',
      icon: Sparkles,
      title: `٧. دعم ${langCount} لغة وتقنية ومعاينة كود الويب`,
      summary: `كتابة وتلوين وفحص وتشغيل ${langCount} لغة برمجة وتقنية حديثة داخل المتصفح.`,
      cards: [
        {
          heading: `موسوعة الـ ${langCount} لغة وتقنية`,
          badge: `${langCount} تقنية`,
          points: [
            `تصفح ${langCount} لغة وتقنية عبر الويب، الأنظمة، السكربتات، البيانات، الذكاء الاصطناعي، السحابة، الموبايل والألعاب، وWeb3.`,
            'تقنيات الويب (HTML, CSS, SCSS, Less, JS, JSX, TS, TSX, Vue, Svelte, Tailwind, Markdown, SVG) تعمل لحظياً مع دعم استيراد الحزم.',
            'لغات Python (عبر Pyodide والمحرك الفوري) وSQL (جداول ونتائج) وPHP وGo وRust وC/C++ وJava وRuby وغيرها تعمل بسهولة.',
          ],
        },
        {
          heading: 'تبويب «كود الويب» (Web Code)',
          badge: 'مترجم HTML / CSS / JS',
          points: [
            'في أعلى لوحة المعاينة يمكنك التحويل لتبويب «كود الويب» لرؤية ونسخ ناتج الترجمة إلى HTML وCSS وJavaScript لأي ملف.',
          ],
        },
      ],
      actions: [
        { id: 'open-languages', label: `استعراض كل الـ ${langCount} لغة وتقنية` },
      ],
    },
    {
      id: 'preview-embed',
      icon: Link2,
      title: '٨. المعاينة الحية، تضمين الروابط، وجلب كود المواقع',
      summary: 'اختبار مقاسات الشاشات، التنقل بين الصفحات، تضمين روابط خارجية، واستخراج كود أي موقع.',
      cards: [
        {
          heading: 'المعاينة الحية والمتصفح المصغّر',
          badge: 'تحديث فوري HMR',
          points: [
            'بدّل بين مقاس سطح المكتب والتابلت (768px) والموبايل (375px)، وتنقل بين صفحات مشروعك عبر شريط العنوان.',
          ],
        },
        {
          heading: 'تضمين أي رابط وجلب الكود المصدري (مثل TrebEdit)',
          badge: 'Embed + Get Source',
          points: [
            'افتح تبويب «تضمين رابط» أو اكتب أي رابط في الشريط لعرض الموقع مباشرة داخل نافذة المعاينة.',
            'استخدم «جلب الكود المصدري» لاستخراج HTML وCSS وJS من أي موقع عام وتنسيقها أو استيرادها للمحرر.',
          ],
        },
      ],
      actions: [
        { id: 'open-embed', label: 'فتح تبويب تضمين رابط' },
        { id: 'open-source-fetch', label: 'جلب الكود المصدري لموقع' },
      ],
    },
    {
      id: 'dock',
      icon: Terminal,
      title: '٩. الطرفية والكونسول والمشكلات وخريطة الاعتماديات',
      summary: 'تصحيح أسرع عبر الطرفية المتكاملة، وحدة التحكم REPL، فحص المشكلات مع الإصلاح الذكي، وخريطة الملفات.',
      cards: [
        {
          heading: 'الطرفية المتكاملة ووحدة التحكم (Console)',
          badge: 'Ctrl+`',
          points: [
            'الطرفية: أوامر help وls وcd وcat وtouch وmkdir وrm وnode وpython وnpm run build وlint وzip وclear.',
            'وحدة التحكم: تلتقط المخرجات والأخطاء من المعاينة مع سطر REPL لتنفيذ JavaScript مباشرة.',
          ],
        },
        {
          heading: 'المشكلات ومراجعة الكود وخريطة الاعتماديات',
          badge: 'فحص شامل + AI Quick-Fix',
          points: [
            'تبويب المشكلات يعرض الأخطاء مع زر «إصلاح بالذكاء» بجانب كل خطأ، ونافذة مراجعة الكود تعطي تقييماً من A+ إلى D.',
            'خريطة الاعتماديات ترسم شبكة الروابط والـ imports بين جميع ملفات المشروع.',
          ],
        },
      ],
      actions: [
        { id: 'open-terminal', label: 'فتح الطرفية المتكاملة' },
        { id: 'open-review', label: 'فتح مراجعة الكود' },
        { id: 'open-graph', label: 'عرض خريطة الاعتماديات' },
      ],
    },
    {
      id: 'deploy',
      icon: Triangle,
      title: '١٠. مزامنة GitHub والنشر على Vercel وتثبيت PWA',
      summary: 'رفع وسحب المستودعات على GitHub، النشر السريع على Vercel، والحفظ التلقائي والعمل بدون إنترنت.',
      cards: [
        {
          heading: 'GitHub والنشر السريع على Vercel',
          badge: 'OAuth / Token · SHA-1',
          points: [
            'GitHub: ربط عبر OAuth أو Token، إنشاء/ربط مستودع، سحب ودفع الملفات مع شارات M وA.',
            'Vercel: حساب بصمة SHA-1 ورفع الملفات بالتوازي في ثوانٍ مع زر «تضمين في المعاينة» لفتح رابط موقعك المنشور فوراً.',
          ],
        },
        {
          heading: 'الحفظ التلقائي وتثبيت التطبيق (PWA) والاختصارات',
          badge: 'IndexedDB · PWA',
          points: [
            'تُحفظ ملفاتك وإعداداتك في IndexedDB محلياً، ويمكنك تثبيت كود لاب كتطبيق PWA مستقل للعمل بدون إنترنت.',
            'الاختصارات الأساسية: Ctrl+Enter للتشغيل، Ctrl+K للوحة الأوامر، Ctrl+P للفتح السريع، Ctrl+B للملفات، Ctrl+` للطرفية، Ctrl+\\ للتقسيم، Ctrl+Shift+F للتركيز.',
          ],
        },
      ],
      actions: [
        { id: 'open-github', label: 'فتح مزامنة GitHub' },
        { id: 'open-vercel', label: 'فتح النشر على Vercel' },
        { id: 'open-shortcuts', label: 'عرض كل الاختصارات' },
        { id: 'open-export', label: 'تصدير وتنزيل المشروع' },
      ],
    },
  ];
}

export function GuideModal({ open, onClose, langCount = 300, onTriggerAction }) {
  const { locale, t, dir } = useI18n();
  const isEn = locale === 'en';
  const [activeId, setActiveId] = useState('layout');
  const [mobilePane, setMobilePane] = useState('content'); // 'chapters' | 'content'
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const sections = useMemo(() => buildGuideSections(locale, langCount), [locale, langCount]);

  const filteredSections = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sections;
    return sections.filter((sec) => {
      if (sec.title.toLowerCase().includes(q) || sec.summary.toLowerCase().includes(q)) return true;
      return sec.cards.some(
        (c) =>
          c.heading.toLowerCase().includes(q) ||
          c.badge.toLowerCase().includes(q) ||
          c.points.some((p) => p.toLowerCase().includes(q))
      );
    });
  }, [sections, query]);

  const currentSection = useMemo(() => {
    return (
      filteredSections.find((s) => s.id === activeId) ||
      filteredSections[0] ||
      sections[0]
    );
  }, [filteredSections, activeId, sections]);

  if (!open) return null;

  const CurrentIcon = currentSection?.icon || BookOpen;

  return (
    <div
      dir={dir}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 ${
        isFullscreen ? 'p-0' : 'p-0 sm:p-4'
      }`}
      role="dialog"
      aria-modal="true"
      aria-label={t('guideModalTitle')}
      onClick={onClose}
    >
      <div
        data-testid="ide-guide-modal"
        className={`w-full flex flex-col bg-white dark:bg-[#0f172a] shadow-2xl overflow-hidden ${
          isFullscreen
            ? 'h-[100dvh] rounded-none border-0'
            : 'h-[100dvh] sm:h-[88vh] sm:max-w-5xl sm:rounded-2xl border-0 sm:border border-slate-200 dark:border-slate-700'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Modal Header */}
        <div className="shrink-0 flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#161f33]">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-slate-100 truncate">
                {t('guideModalTitle')}
              </h2>
              <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 truncate">
                {t('guideModalSubtitle', langCount)}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="relative hidden sm:flex items-center w-56 md:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 pointer-events-none" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('guideSearchPlaceholder')}
                className="w-full ps-8 pe-7 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  className="absolute end-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
                >
                  <X className="w-3 h-3" />
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreen((v) => !v)}
              title={isFullscreen ? (isEn ? 'Windowed' : 'تصغير') : isEn ? 'Fullscreen' : 'ملء الشاشة'}
              className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800"
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
            <button
              type="button"
              data-testid="guide-close-btn"
              onClick={onClose}
              aria-label={t('closeAria')}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-600 text-rose-500 hover:text-white text-xs font-bold transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
              <span>{isEn ? 'Exit' : 'خروج'}</span>
            </button>
          </div>
        </div>

        {/* Mobile search bar */}
        <div className="sm:hidden shrink-0 px-4 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40">
          <div className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute start-2.5 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('guideSearchPlaceholder')}
              className="w-full ps-8 pe-7 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 outline-none focus:border-sky-500"
            />
          </div>
        </div>

        {/* Mobile Chapters Switcher */}
        <div className="md:hidden shrink-0 px-3 py-2 border-b border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/60 flex items-center gap-2">
          <button
            type="button"
            onClick={() => setMobilePane('chapters')}
            className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold ${
              mobilePane === 'chapters'
                ? 'bg-sky-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
            }`}
          >
            {isEn ? `Chapters (${filteredSections.length})` : `فصول الدليل (${filteredSections.length})`}
          </button>
          <button
            type="button"
            onClick={() => setMobilePane('content')}
            className={`flex-1 py-1.5 px-2.5 rounded-lg text-xs font-bold truncate ${
              mobilePane === 'content'
                ? 'bg-emerald-600 text-white'
                : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-300 dark:border-slate-700'
            }`}
          >
            {currentSection?.title || (isEn ? 'Read Guide' : 'عرض الشرح')}
          </button>
        </div>

        {/* Body: Sidebar chapters + Detailed content */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          <nav
            aria-label={t('guideNavAria')}
            className={`${
              mobilePane === 'chapters' ? 'flex flex-1 md:flex-none' : 'hidden md:flex'
            } md:w-72 shrink-0 md:border-e border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0b1120] p-2.5 flex-col gap-1 overflow-y-auto sidebar-scroll`}
          >
            {filteredSections.map((sec) => {
              const Icon = sec.icon;
              const isActive = currentSection?.id === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  data-testid={`guide-tab-${sec.id}`}
                  onClick={() => {
                    setActiveId(sec.id);
                    setMobilePane('content');
                  }}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-start text-xs font-medium transition-colors shrink-0 ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-700 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800/70'
                  }`}
                >
                  <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : 'text-sky-500'}`} />
                  <span className="leading-snug">{sec.title}</span>
                </button>
              );
            })}
          </nav>

          {/* Main Section Detail */}
          <div
            className={`${
              mobilePane === 'content' ? 'block' : 'hidden md:block'
            } flex-1 min-h-0 overflow-y-auto sidebar-scroll p-4 sm:p-6 space-y-5`}
          >
            {filteredSections.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 gap-2 text-slate-500 dark:text-slate-400">
                <Search className="w-8 h-8 opacity-40" />
                <p className="text-sm font-medium">{t('noMatchingResults')}</p>
              </div>
            ) : currentSection ? (
              <>
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/70 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-xl bg-sky-500/15 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
                      <CurrentIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100">
                        {currentSection.title}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {currentSection.summary}
                      </p>
                    </div>
                  </div>
                </div>

                {currentSection.id === 'layout' && (
                  <div
                    dir="ltr"
                    className="grid grid-cols-1 sm:grid-cols-4 gap-2 rounded-xl border border-dashed border-sky-500/40 bg-sky-500/5 p-3 text-center text-xs"
                  >
                    <div className="rounded-lg bg-slate-800 text-slate-100 p-2.5 space-y-1">
                      <div className="font-mono text-[10px] text-sky-400 uppercase">Left Edge</div>
                      <div className="font-semibold">{locale === 'en' ? 'Activity Bar' : 'شريط الأنشطة'}</div>
                    </div>
                    <div className="rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-2.5 space-y-1">
                      <div className="font-mono text-[10px] text-sky-500 uppercase">Left Sidebar</div>
                      <div className="font-semibold">{locale === 'en' ? 'File Explorer' : 'الملفات والمجلدات'}</div>
                    </div>
                    <div className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2.5 space-y-1">
                      <div className="font-mono text-[10px] text-emerald-500 uppercase">Center</div>
                      <div className="font-semibold">{locale === 'en' ? 'Editor + Minimap + Dock' : 'المحرر + الخريطة + الطرفية'}</div>
                    </div>
                    <div className="rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-2.5 space-y-1">
                      <div className="font-mono text-[10px] text-amber-500 uppercase">Right Pane</div>
                      <div className="font-semibold">{locale === 'en' ? 'Live Preview / Embed' : 'المعاينة / تضمين رابط'}</div>
                    </div>
                  </div>
                )}

                <div className="space-y-4">
                  {currentSection.cards.map((card) => (
                    <div
                      key={card.heading}
                      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0b1120] p-4 sm:p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h4 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                          {card.heading}
                        </h4>
                        <span className="text-[11px] font-mono text-sky-600 dark:text-sky-400">
                          {card.badge}
                        </span>
                      </div>
                      <ul className="space-y-2.5">
                        {card.points.map((pt) => (
                          <li key={pt} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                            <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                            <span>{pt}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                {currentSection.actions?.length > 0 && (
                  <div className="pt-2 flex flex-wrap items-center gap-2">
                    {currentSection.actions.map((act) => (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => {
                          onTriggerAction?.(act.id);
                          onClose?.();
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold transition-colors shadow-sm"
                      >
                        <span>{act.label}</span>
                        <ArrowRight className={`w-3.5 h-3.5 ${locale === 'ar' ? 'rotate-180' : ''}`} />
                      </button>
                    ))}
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export default GuideModal;
