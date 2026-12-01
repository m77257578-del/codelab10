'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  Code2,
  Columns2,
  Command,
  Download,
  Eye,
  FolderTree,
  GitBranch,
  GitCommit,
  Keyboard,
  Layers,
  Link2,
  Play,
  Search,
  Settings,
  Sparkles,
  Terminal,
  Triangle,
  X,
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  Globe,
  Smartphone,
} from 'lucide-react';
import { useI18n } from '../lib/LocaleContext';

function buildGuideSections(locale, langCount) {
  const isEn = locale === 'en';

  if (isEn) {
    return [
      {
        id: 'layout',
        icon: Layers,
        title: '1. Workspace Layout & Interface',
        summary: 'Understand the 4 main areas of CodeLab IDE and how every panel is arranged.',
        cards: [
          {
            heading: 'Fixed IDE Spatial Layout',
            badge: 'Left → Center → Right',
            points: [
              `Leftmost edge (Activity Bar): Quick icon strip to toggle Files, Search, ${langCount} Languages, Templates, Terminal, Problems, Dependency Graph, GitHub, Command Palette, Guide, and Settings.`,
              'Left sidebar (File Explorer): Shows your project tree, folders, files, media assets, and local upload/export controls.',
              'Center area (Code Editor & Bottom Dock): Multi-tab split-screen editor on top, plus the Integrated Terminal, Console, and Problems dock below.',
              'Right pane (Live Preview & Embed): Real-time preview of your app, compiled Web Code viewer, or any embedded external website URL.',
            ],
          },
          {
            heading: 'Top Header & Workspace Toolbar',
            badge: 'Quick Controls',
            points: [
              'Header bar: Access Editor focus, Languages, Templates, Site Guide, Keyboard Shortcuts, PWA Install button, and the main Run button.',
              'Toolbar: Toggle Panels (Files / Terminal / Preview / Focus Mode), import Folders or ZIP archives, export ZIP, sync GitHub, deploy to Vercel, Find/Format code, Split Screen, and toggle Dark/Light theme or Arabic/English UI.',
              'Bottom Status Bar: Shows connected GitHub branch & pending changes, cursor Ln/Col, Tab spaces, active language, and total problems count.',
            ],
          },
        ],
        actions: [
          { id: 'toggle-explorer', label: 'Toggle File Explorer' },
          { id: 'toggle-preview', label: 'Toggle Live Preview' },
        ],
      },
      {
        id: 'files',
        icon: FolderTree,
        title: '2. Files, Folders & Media Management',
        summary: 'Create, organize, import, drag-and-drop, and export full multi-file projects.',
        cards: [
          {
            heading: 'Creating & Organizing Files',
            badge: 'File Explorer',
            points: [
              'Click New File or New Folder in the Explorer header to create files anywhere (you can type nested paths like src/utils/helper.ts).',
              'Hover any file or folder to Rename, Duplicate, Delete, or click Open to Side to view two files side-by-side.',
              'Click the project name at the top of the File Explorer to rename your workspace before exporting or deploying.',
              'Use the filter input in the File Explorer or press Ctrl+P (Quick Open) to jump to any file instantaneously.',
            ],
          },
          {
            heading: 'Importing & Exporting Projects',
            badge: 'ZIP · Folder · Media',
            points: [
              'Drag & drop an entire folder, code files, ZIP archive, or images/video/audio straight into the File Explorer.',
              'Use "Import Folder" or "Import ZIP" to load existing projects — CodeLab automatically preserves folder hierarchy.',
              'Open or Save files directly to your local disk using the File System Access buttons ("Open" / "Save").',
              'Click "Download" to export your project as a clean .zip archive or workspace .json snapshot.',
            ],
          },
        ],
        actions: [
          { id: 'open-quick-open', label: 'Quick Open (Ctrl+P)' },
          { id: 'open-templates', label: 'Browse Starter Templates' },
        ],
      },
      {
        id: 'editor',
        icon: Code2,
        title: '3. Pro Code Editor & Split Screen',
        summary: 'Full VS Code-style editing features: IntelliSense, multi-cursor, minimap, formatting, and split panes.',
        cards: [
          {
            heading: 'Editing, Autocomplete & Navigation',
            badge: 'CodeMirror 6',
            points: [
              'Smart IntelliSense: Autocomplete suggestions pop up as you type or via Ctrl+Space across HTML tags, CSS properties, JS/TS scopes, and workspace symbols.',
              'Code Minimap: Use the vertical code overview on the side of the editor to click or drag smoothly through large files (highlights errors & current line).',
              'Multi-cursor & Line Actions: Select next occurrence with Ctrl+D, select all matches with Ctrl+Shift+L, move lines with Alt+Up/Down, and toggle comments with Ctrl+/.',
              'Find & Replace (Ctrl+F) and Prettier Auto-Formatting are built into the toolbar and Command Palette (Ctrl+K).',
            ],
          },
          {
            heading: 'Split Screen & Media Viewer',
            badge: 'Multi-Group',
            points: [
              'Click Split Screen (Ctrl+\\) to open multiple editor groups side-by-side or stacked top/bottom, and drag the divider handle to resize.',
              'Opening an image, video, or audio file displays the built-in Media Viewer with a 1-click button to copy or insert its HTML tag into index.html.',
              'On phones and tablets, the Mobile Coding Bar above the keyboard gives instant access to brackets, tags, snippets, undo/redo, and arrow movement.',
            ],
          },
        ],
        actions: [
          { id: 'split-editor', label: 'Split Editor Screen' },
          { id: 'open-palette', label: 'Command Palette (Ctrl+K)' },
        ],
      },
      {
        id: 'languages',
        icon: Sparkles,
        title: `4. ${langCount} Languages & Web Execution`,
        summary: `Write, highlight, lint, and run code across ${langCount} programming languages & technologies.`,
        cards: [
          {
            heading: `How ${langCount} Languages Work`,
            badge: `${langCount} Supported`,
            points: [
              `Open the Languages modal anytime to pick from ${langCount} languages & technologies across Web, Systems, Scripting, Data, AI/ML, Cloud/DevOps, Mobile/GameDev, and Web3.`,
              'Each language automatically gets tailored syntax highlighting, file extension detection (including Dockerfile, Makefile, .env, CMakeLists.txt), starter boilerplate, and icon badge.',
              'Web stack (HTML, CSS, SCSS, Less, JS, JSX, TS, TSX, Vue SFC, Svelte, Tailwind utilities, Markdown, SVG) bundles and runs seamlessly in the browser.',
              'Python runs via Pyodide + instant offline engine; SQL executes real in-browser queries with formatted tables; PHP, Go, Rust, C/C++, Java, Ruby, Dart, Bash, and more run via the built-in engine.',
            ],
          },
          {
            heading: 'Web Code Inspection Tab',
            badge: 'Code → HTML / CSS / JS',
            points: [
              'Inside the Live Preview header, switch to the "Web Code" tab to inspect the transpiled HTML, CSS, and JavaScript produced for your active file.',
              'Great for learning how TypeScript, JSX, Vue, Svelte, SCSS, Python, SQL, or config files translate into standard browser code — copy any tab with 1 click.',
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
        title: '5. Live Preview, Simple Browser & Embed URL',
        summary: 'Preview local multi-page routes, test mobile/tablet sizes, or embed any live website URL.',
        cards: [
          {
            heading: 'Live Preview & Simple Browser',
            badge: 'Hot Updates (HMR)',
            points: [
              'CSS and HTML/JS edits update smoothly in the right Preview pane. Use the Desktop, Tablet (768px), and Mobile (375px) viewport toggles to test responsiveness.',
              'Use the Simple Browser address bar to navigate between workspace pages (e.g. /about.html, /contact, Back, Forward, Home) or open the live preview URL in a full browser tab.',
            ],
          },
          {
            heading: 'Embed Any URL & Get Website Source Code',
            badge: 'TrebEdit-Style Source',
            points: [
              'Click the "Embed URL" tab in the Preview header (or type a domain like myapp.vercel.app or https://example.com into the Simple Browser bar).',
              'Click "Get Source" in the toolbar, Activity Bar, or Embed URL bar to fetch any public website’s full HTML, CSS, and JS source code, beautify it, or import it straight into the Editor!',
              'Note: Some third-party sites block iframe embedding via X-Frame-Options/CSP headers — if a site refuses to display inside an iframe, use "Get Source" or "Open Live Site".',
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
        title: '6. Terminal, Console, Problems & Graph',
        summary: 'Debug faster with the integrated CLI terminal, JS REPL console, code review, and dependency graph.',
        cards: [
          {
            heading: 'Integrated Terminal & Console',
            badge: 'Ctrl+`',
            points: [
              'Terminal tab: Run virtual workspace CLI commands such as help, ls, cd, cat, touch, mkdir, rm, node <file>, python <file>, npm run build, lint, zip, and clear.',
              'Console tab: Captures console.log / warn / error and uncaught runtime errors from the Live Preview, plus an interactive JS REPL input at the bottom.',
            ],
          },
          {
            heading: 'Problems, Code Review & Dependency Graph',
            badge: 'Static Analysis',
            points: [
              'Problems tab & Code Review modal: Inspect syntax/bracket/logic issues across all workspace files with quality scoring (A+ to D) and 1-click jump to the exact line.',
              'Dependency Graph button in the Activity Bar visualizes imports and links between your HTML, CSS, JS, TS, and media files.',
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
        title: '7. GitHub Sync & Fast Vercel Deployment',
        summary: 'Push & pull repositories on GitHub and deploy projects live to Vercel in seconds.',
        cards: [
          {
            heading: 'GitHub Repository Integration',
            badge: 'OAuth / PAT',
            points: [
              'Open GitHub from the toolbar, Activity Bar, or blue status bar. Connect via GitHub OAuth or a Personal Access Token (encrypted server-side in memory).',
              'Link an existing repository or create a new one, pull remote files into your workspace, inspect Modified (M) / Added (A) badges in the File Explorer, and push commits directly.',
            ],
          },
          {
            heading: 'High-Speed Vercel Deployment',
            badge: 'SHA-1 Dedup + Parallel Upload',
            points: [
              'Open the Vercel modal, connect your Vercel API token, choose your project name/team/framework, and click Deploy.',
              'CodeLab hashes files with SHA-1, skips already-uploaded unchanged files, uploads blobs in parallel, and uses zero-build settings for static sites so deployments finish rapidly.',
              'After deployment succeeds, click "Embed in Preview" right inside the Vercel modal to load your live *.vercel.app URL directly inside the IDE preview pane!',
            ],
          },
        ],
        actions: [
          { id: 'open-github', label: 'Open GitHub Sync' },
          { id: 'open-vercel', label: 'Open Vercel Deploy' },
        ],
      },
      {
        id: 'settings',
        icon: Settings,
        title: '8. Settings, PWA Install & Shortcuts',
        summary: 'Customize appearance, work offline with IndexedDB/PWA, and master keyboard shortcuts.',
        cards: [
          {
            heading: 'Personalization & Offline Support',
            badge: 'IndexedDB · PWA',
            points: [
              'Your workspace files and preferences auto-save locally in browser storage (IndexedDB / localStorage) so you never lose progress on refresh.',
              'Open Editor Settings to switch Arabic/English, font size, tab size (2 or 4), Word Wrap, Auto-Run, Minimap, and Mobile Coding Bar.',
              'Install CodeLab as a standalone Desktop/Mobile app (PWA) using the Install button in the header to code offline anytime.',
            ],
          },
          {
            heading: 'Essential Keyboard Shortcuts',
            badge: 'Productivity',
            points: [
              'Ctrl+Enter: Run code & update preview · Ctrl+K: Command Palette · Ctrl+P: Quick Open file.',
              'Ctrl+B: Toggle File Explorer · Ctrl+`: Toggle Terminal · Ctrl+\\: Split Editor · Ctrl+Shift+F: Focus Mode.',
              'Ctrl+F: Find & Replace · Ctrl+D: Multi-cursor next match · Ctrl+/: Toggle comment · Alt+Up/Down: Move line.',
            ],
          },
        ],
        actions: [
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
      title: '١. تخطيط الشاشة ومكونات الموقع',
      summary: 'تعرّف على المناطق الأربع الرئيسية في محرر كود لاب وأماكن كل لوحة في الواجهة.',
      cards: [
        {
          heading: 'التوزيع الثابت لمساحة العمل (يسار ← وسط ← يمين)',
          badge: 'تخطيط VS Code',
          points: [
            `أقصى الشمال (شريط الأنشطة Activity Bar): عمود الأيقونات السريع لفتح وإخفاء الملفات، البحث السريع، الـ ${langCount} لغة وتقنية، القوالب، الطرفية، المشكلات، خريطة الاعتماديات، GitHub، لوحة الأوامر، الدليل، والإعدادات.`,
            'بجانب الشريط على الشمال (مستكشف الملفات File Explorer): يعرض شجرة المجلدات والملفات والوسائط مع أزرار الإنشاء والرفع والتحميل.',
            'في المنتصف (محرر الأكواد واللوحة السفلية): مساحة كتابة الأكواد بتبويبات متعددة وإمكانية تقسيم الشاشة، وأسفلها الطرفية ووحدة التحكم والمشكلات.',
            'على اليمين (المعاينة الحية وتضمين الروابط): تعرض نتيجة مشروعك لحظياً، أو كود الويب المُترجم، أو أي رابط موقع خارجي مُضمّن.',
          ],
        },
        {
          heading: 'الشريط العلوي وشريط الأدوات وشريط الحالة',
          badge: 'التحكم السريع',
          points: [
            'الشريط العلوي: للوصول السريع إلى المحرر، اللغات، القوالب، دليل الاستخدام، الاختصارات، زر تثبيت التطبيق (PWA)، وزر التشغيل الرئيسي.',
            'شريط الأدوات: للتحكم في إظهار/إخفاء اللوحات، وضع التركيز، استيراد مجلد أو ملف ZIP، تنزيل المشروع، ربط GitHub، النشر على Vercel، البحث، التنسيق، تقسيم الشاشة، وتبديل اللغة والوضع الداكن/الفاتح.',
            'شريط الحالة الأزرق بالأسفل: يعرض مستودع GitHub والتغييرات، رقم السطر والعمود، حجم المسافات، اللغة الحالية، وعدد المشكلات المكتشفة.',
          ],
        },
      ],
      actions: [
        { id: 'toggle-explorer', label: 'تبديل مستكشف الملفات' },
        { id: 'toggle-preview', label: 'تبديل المعاينة الحية' },
      ],
    },
    {
      id: 'files',
      icon: FolderTree,
      title: '٢. إدارة الملفات والمجلدات والوسائط',
      summary: 'إنشاء وتنظيم ورفع وسحب المشاريع الكاملة والصور والفيديو والصوت بسهولة.',
      cards: [
        {
          heading: 'إنشاء الملفات وتنظيم المجلدات',
          badge: 'مستكشف الملفات',
          points: [
            'اضغط على أيقونة «ملف جديد» أو «مجلد جديد» في أعلى مستكشف الملفات، ويمكنك كتابة مسارات متداخلة مثل src/utils/app.ts مباشرة.',
            'مرّر المؤشر على أي ملف لتظهر أزرار: فتح في شاشة مقسمة، إعادة التسمية، التكرار، أو الحذف.',
            'اضغط على اسم المشروع في أعلى المستكشف لتعديله في أي وقت قبل التنزيل أو النشر.',
            'استخدم مربع تصفية الملفات أو اختصار Ctrl+P للوصول السريع لأي ملف داخل المشاريع الكبيرة.',
          ],
        },
        {
          heading: 'الاستيراد والسحب والإفلات والتصدير',
          badge: 'ZIP · مجلد · وسائط',
          points: [
            'اسحب وأفلت مجلداً كاملاً أو ملفات كود أو ملف ZIP أو صوراً وفيديو وصوتاً مباشرة داخل مستكشف الملفات.',
            'أو استخدم أزرار «استيراد مجلد» و«استيراد ZIP» و«رفع وسائط» لاستيراد مشروعك بكامل هيكله.',
            'يمكنك فتح ملف مباشر من جهازك وحفظ التعديلات عليه عبر أزرار «فتح ملف» و«حفظ».',
            'اضغط «تنزيل» لتصدير المشروع كاملاً كملف مضغوط ZIP أو نسخة JSON.',
          ],
        },
      ],
      actions: [
        { id: 'open-quick-open', label: 'الفتح السريع (Ctrl+P)' },
        { id: 'open-templates', label: 'تصفح القوالب الجاهزة' },
      ],
    },
    {
      id: 'editor',
      icon: Code2,
      title: '٣. استخدام المحرر الاحترافي وتقسيم الشاشة',
      summary: 'كل مزايا VS Code: الإكمال التلقائي، الخريطة المصغرة، المؤشرات المتعددة، والتقسيم.',
      cards: [
        {
          heading: 'أدوات الكتابة والإكمال التلقائي',
          badge: 'CodeMirror 6',
          points: [
            'الإكمال التلقائي (IntelliSense): يظهر تلقائياً أثناء الكتابة أو عبر Ctrl+Space لاقتراح وسوم HTML وخصائص CSS ودوال JS/TS وملفات المشروع.',
            'الخريطة المصغرة (Minimap): شريط معاينة مصغّر على يمين المحرر للتنقل السريع بالنقر أو السحب في الملفات الطويلة مع توضيح الأسطر التي بها أخطاء.',
            'تعديل أكثر من موضع (Multi-Cursor): اضغط Ctrl+D لتحديد التكرار التالي، وCtrl+Shift+L لتحديد كل التكرارات، وAlt+سهم أعلى/أسفل لتحريك السطر، وCtrl+/ للتعليق.',
            'البحث والاستبدال (Ctrl+F) وتنسيق الكود التلقائي (Format) متاحان من شريط الأدوات ولوحة الأوامر (Ctrl+K).',
          ],
        },
        {
          heading: 'تقسيم الشاشة وعارض الوسائط وشريط الهاتف',
          badge: 'شاشات متعددة',
          points: [
            'اضغط «تقسيم الشاشة» (Ctrl+\\) لفتح ملفين أو أكثر جنباً إلى جنب أو أعلى وأسفل، واسحب الفاصل لتغيير الأحجام.',
            'عند فتح صورة أو فيديو أو ملف صوتي يظهر عارض وسائط مع زر لإدراج وسم HTML الخاص به مباشرة داخل index.html.',
            'على الموبايل والتابلت يظهر شريط اختصارات الكود السريع أعلى لوحة المفاتيح لإدخال الأقواس والوسوم والتراجع وتحريك المؤشر بسهولة.',
          ],
        },
      ],
      actions: [
        { id: 'split-editor', label: 'تقسيم شاشة المحرر' },
        { id: 'open-palette', label: 'فتح لوحة الأوامر (Ctrl+K)' },
      ],
    },
    {
      id: 'languages',
      icon: Sparkles,
      title: `٤. دعم ${langCount} لغة وتقنية وتشغيل الأكواد`,
      summary: `كتابة وتلوين وفحص وتشغيل ${langCount} لغة برمجة وتقنية حديثة مباشرة داخل المتصفح.`,
      cards: [
        {
          heading: `كيف تعمل الـ ${langCount} لغة وتقنية؟`,
          badge: `${langCount} لغة وتقنية`,
          points: [
            `افتح نافذة اللغات لاختيار أي لغة من بين ${langCount} لغة وتقنية مقسمة إلى: الويب، الأنظمة، السكربتات، البيانات، الذكاء الاصطناعي، السحابة وDevOps، الموبايل والألعاب، وWeb3.`,
            'كل ملف يأخذ تلقائياً التلوين اللغوي المناسب والأيقونة الخاصة به (بما في ذلك ملفات مثل Dockerfile وMakefile و.env وCMakeLists.txt).',
            'تقنيات الويب (HTML, CSS, SCSS, Less, JS, JSX, TS, TSX, Vue, Svelte, Tailwind, Markdown, SVG) تُبنى وتُعاين لحظياً مع دعم استيراد الحزم.',
            'لغات Python (عبر Pyodide والمحرك الفوري) وSQL (جداول ونتائج حقيقية) وPHP وGo وRust وC/C++ وJava وRuby وغيرها تعمل مباشرة بدون تعقيد.',
          ],
        },
        {
          heading: 'تبويب فحص «كود الويب» (Web Code)',
          badge: 'التحويل إلى HTML/CSS/JS',
          points: [
            'في رأس نافذة المعاينة على اليمين يوجد تبويب «كود الويب» الذي يعرض ناتج التحويل البرمجي للملف المفتوح إلى HTML وCSS وJavaScript قياسية.',
            'مفيد جداً لفهم كيفية ترجمة JSX أو TypeScript أو Vue أو Svelte أو SCSS أو Python أو SQL إلى كود ويب جاهز مع زر نسخ مباشر.',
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
      title: '٥. المعاينة الحية والمتصفح المصغّر وتضمين الروابط',
      summary: 'معاينة صفحات المشروع المتعددة، اختبار المقاسات، وتضمين أي رابط موقع خارجي مكان المعاينة.',
      cards: [
        {
          heading: 'المعاينة الحية والمتصفح المصغّر (Simple Browser)',
          badge: 'تحديث فوري HMR',
          points: [
            'التعديلات على CSS وHTML وJS تظهر فوراً في لوحة المعاينة على اليمين، ويمكنك التبديل بين مقاس سطح المكتب والتابلت (768px) والموبايل (375px).',
            'شريط العنوان في أعلى المعاينة يتيح التنقل بين صفحات مشروعك (مثل /about أو /contact) مع أزرار للخلف وللأمام وللصفحة الرئيسية أو فتح المعاينة في تبويب مستقل.',
          ],
        },
        {
          heading: 'تضمين رابط موقع واستخراج الكود المصدري (مثل TrebEdit)',
          badge: 'Embed + Get Source',
          points: [
            'اضغط على تبويب «تضمين رابط» في أعلى لوحة المعاينة (أو اكتب أي رابط مثل https://example.com واضغط Enter).',
            'استخدم زر «كود موقع / جلب الكود المصدري» في شريط الأدوات أو شريط الأنشطة أو داخل المعاينة لإدخال رابط أي موقع واستخراج كود HTML وCSS وJS الخاص به وتنسيقه أو فتحه مباشرة في المحرر مثل TrebEdit.',
            'ملحوظة أمان: بعض المواقع تمنع فتحها داخل إطار iframe (عبر X-Frame-Options)؛ في هذه الحالة يمكنك دائماً جلب كودها المصدري أو فتحها في تبويب مستقل.',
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
      title: '٦. الطرفية ووحدة التحكم والمشكلات وخريطة الاعتماديات',
      summary: 'أدوات الفحص والتشغيل والتصحيح في اللوحة السفلية وشريط الأنشطة.',
      cards: [
        {
          heading: 'الطرفية المتكاملة (Terminal) ووحدة التحكم (Console)',
          badge: 'Ctrl+`',
          points: [
            'تبويب الطرفية: يدعم أوامر شبيهة بالنظام مثل help وls وcd وcat وtouch وmkdir وrm وnode وpython وnpm run build وlint وzip وclear.',
            'تبويب وحدة التحكم (Console): يلتقط رسائل console.log والتحذيرات والأخطاء من المعاينة الحية، مع سطر REPL لتنفيذ أوامر JavaScript فورية.',
          ],
        },
        {
          heading: 'المشكلات ومراجعة الكود وخريطة الاعتماديات',
          badge: 'تحليل ذكي بدون أخطاء',
          points: [
            'تبويب المشكلات ونافذة مراجعة الكود: تفحص كل ملفات المشروع وتمنحك تقييماً للجودة (من A+ إلى D)، وعند الضغط على أي خطأ ينتقل المحرر تلقائياً لسطر المشكلة.',
            'أيقونة خريطة الاعتماديات في شريط الأنشطة تعرض شبكة الارتباطات والـ imports بين ملفات HTML وCSS وJS والصور في مشروعك.',
          ],
        },
      ],
      actions: [
        { id: 'open-terminal', label: 'فتح الطرفية المتكاملة' },
        { id: 'open-review', label: 'فتح تقرير مراجعة الكود' },
        { id: 'open-graph', label: 'عرض خريطة الاعتماديات' },
      ],
    },
    {
      id: 'deploy',
      icon: Triangle,
      title: '٧. المزامنة مع GitHub والنشر السريع على Vercel',
      summary: 'اربط مستودع GitHub لرفع وسحب التغييرات، وانشر موقعك على Vercel بسرعة فائقة.',
      cards: [
        {
          heading: 'الربط والمزامنة مع GitHub',
          badge: 'OAuth / Token',
          points: [
            'افتح نافذة GitHub من شريط الأدوات أو شريط الأنشطة أو الشريط الأزرق بالأسفل، وسجّل الدخول عبر OAuth أو Personal Access Token (يُشفّر في الذاكرة على الخادم).',
            'اربط مشروعك بمستودع موجود أو أنشئ مستودعاً جديداً، واسحب الملفات (Pull) أو ارفع تعديلاتك (Push) مع ظهور علامات M للتعديل وA للإضافة بجانب الملفات.',
          ],
        },
        {
          heading: 'النشر الفائق السرعة على Vercel',
          badge: 'رفع متوازٍ + بصمة SHA-1',
          points: [
            'افتح نافذة Vercel وألصق التوكن الخاص بحسابك، ثم اختر اسم المشروع والفريق واضغط «نشر على Vercel».',
            'يقوم المحرر بحساب بصمة SHA-1 للملفات وتخطي الملفات غير المتغيرة ورفع الملفات الجديدة بالتوازي، مع إعدادات Static فورية بدون بناء ثقيل لتسريع النشر.',
            'فور انتهاء النشر يظهر زر «تضمين في المعاينة» لفتح رابط موقعك الحقيقي مباشرة في لوحة المعاينة على اليمين.',
          ],
        },
      ],
      actions: [
        { id: 'open-github', label: 'فتح مزامنة GitHub' },
        { id: 'open-vercel', label: 'فتح النشر على Vercel' },
      ],
    },
    {
      id: 'settings',
      icon: Settings,
      title: '٨. الإعدادات وتثبيت التطبيق (PWA) والاختصارات',
      summary: 'تخصيص المحرر، الحفظ التلقائي والعمل بدون إنترنت، وأهم اختصارات لوحة المفاتيح.',
      cards: [
        {
          heading: 'الإعدادات والعمل بدون إنترنت',
          badge: 'IndexedDB · PWA',
          points: [
            'تُحفظ ملفاتك وإعداداتك تلقائياً في متصفحك (IndexedDB) حتى لا يضيع عملك عند تحديث الصفحة.',
            'من «إعدادات المحرر» يمكنك تغيير لغة الواجهة (العربية / الإنجليزية)، حجم الخط، حجم المسافة البادئة (2 أو 4)، التفاف الأسطر، التحديث التلقائي، الخريطة المصغرة، وشريط الهاتف.',
            'استخدم زر «تثبيت التطبيق» في الشريط العلوي لتثبيت كود لاب كتطبيق مستقل على الكمبيوتر أو الهاتف للعمل بدون إنترنت.',
          ],
        },
        {
          heading: 'أهم اختصارات لوحة المفاتيح',
          badge: 'سرعة الاحتراف',
          points: [
            'Ctrl+Enter: تشغيل الكود وتحديث المعاينة · Ctrl+K: لوحة الأوامر الشاملة · Ctrl+P: الفتح السريع لأي ملف.',
            'Ctrl+B: إظهار/إخفاء الملفات · Ctrl+`: فتح/إغلاق الطرفية · Ctrl+\\: تقسيم الشاشة · Ctrl+Shift+F: وضع التركيز.',
            'Ctrl+F: البحث والاستبدال · Ctrl+D: تحديد التكرار التالي · Ctrl+/: تعليق السطر · Alt+سهم أعلى/أسفل: تحريك السطر.',
          ],
        },
      ],
      actions: [
        { id: 'open-shortcuts', label: 'عرض كل الاختصارات' },
        { id: 'open-export', label: 'تصدير وتنزيل المشروع' },
      ],
    },
  ];
}

export function GuideModal({ open, onClose, langCount = 300, onTriggerAction }) {
  const { locale, t, dir } = useI18n();
  const [activeId, setActiveId] = useState('layout');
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
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70"
      role="dialog"
      aria-modal="true"
      aria-label={t('guideModalTitle')}
      onClick={onClose}
    >
      <div
        data-testid="ide-guide-modal"
        className="w-full max-w-5xl h-[86vh] max-h-[760px] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0f172a] shadow-2xl overflow-hidden"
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
              onClick={onClose}
              aria-label={t('closeAria')}
              className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-200/70 dark:hover:bg-slate-800"
            >
              <X className="w-4 h-4" />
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

        {/* Body: Sidebar chapters + Detailed content */}
        <div className="flex-1 min-h-0 flex flex-col md:flex-row overflow-hidden">
          {/* Chapter navigation */}
          <nav
            aria-label={t('guideNavAria')}
            className="md:w-72 shrink-0 border-b md:border-b-0 md:border-e border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0b1120] p-2.5 flex md:flex-col gap-1 overflow-x-auto md:overflow-y-auto no-scrollbar"
          >
            {filteredSections.map((sec) => {
              const Icon = sec.icon;
              const isActive = currentSection?.id === sec.id;
              return (
                <button
                  key={sec.id}
                  type="button"
                  data-testid={`guide-tab-${sec.id}`}
                  onClick={() => setActiveId(sec.id)}
                  className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-start text-xs font-medium transition-colors whitespace-nowrap md:whitespace-normal shrink-0 ${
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
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-6 space-y-5">
            {filteredSections.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-12 gap-2 text-slate-500 dark:text-slate-400">
                <Search className="w-8 h-8 opacity-40" />
                <p className="text-sm font-medium">{t('noMatchingResults')}</p>
              </div>
            ) : currentSection ? (
              <>
                {/* Chapter Hero Header */}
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

                {/* Quick interactive overview bar on Layout section */}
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
                      <div className="font-semibold">{locale === 'en' ? 'Editor + Terminal' : 'المحرر + الطرفية'}</div>
                    </div>
                    <div className="rounded-lg bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 p-2.5 space-y-1">
                      <div className="font-mono text-[10px] text-amber-500 uppercase">Right Pane</div>
                      <div className="font-semibold">{locale === 'en' ? 'Live Preview / Embed' : 'المعاينة / تضمين رابط'}</div>
                    </div>
                  </div>
                )}

                {/* Detail Cards */}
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
                        <span className="px-2.5 py-0.5 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-400 border border-sky-500/20 text-[11px] font-mono font-medium">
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

                {/* Try It Now Action Buttons */}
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
