// Curated Searchable CDN Package Catalog, Live npm Registry Search, & One-Click Install / Uninstall

export const CDN_CATALOG = [
  {
    id: 'tailwindcss',
    name: 'Tailwind CSS',
    npmName: 'tailwindcss',
    category: 'css',
    version: '3.4.x',
    publisher: 'Tailwind Labs',
    descAr: 'إطار عمل CSS بالأصناف الجاهزة لبناء واجهات حديثة بسرعة.',
    descEn: 'Utility-first CSS framework via Play CDN script.',
    htmlTag: '<script src="https://cdn.tailwindcss.com"></script>',
    esmImport: '',
    detectRe: /cdn\.tailwindcss\.com|tailwindcss/i,
  },
  {
    id: 'bootstrap',
    name: 'Bootstrap 5',
    npmName: 'bootstrap',
    category: 'css',
    version: '5.3.3',
    publisher: 'Bootstrap Team',
    descAr: 'شبكة ومكونات CSS جاهزة متجاوبة مع الأزرار والنماذج.',
    descEn: 'Popular responsive CSS grid, components, and icons bundle.',
    htmlTag: '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" />',
    esmImport: '',
    detectRe: /bootstrap@5|bootstrap\.min\.css/i,
  },
  {
    id: 'daisyui',
    name: 'DaisyUI',
    npmName: 'daisyui',
    category: 'css',
    version: '4.12.10',
    publisher: 'Pouya Saadeghi',
    descAr: 'مكونات واجهة جاهزة فوق Tailwind CSS (أزرار، بطاقات، نماذج).',
    descEn: 'Clean semantic component classes built on top of Tailwind CSS.',
    htmlTag: '<link href="https://cdn.jsdelivr.net/npm/daisyui@4.12.10/dist/full.min.css" rel="stylesheet" type="text/css" />',
    esmImport: '',
    detectRe: /daisyui/i,
  },
  {
    id: 'bulma',
    name: 'Bulma CSS',
    npmName: 'bulma',
    category: 'css',
    version: '1.0.2',
    publisher: 'Jeremy Thomas',
    descAr: 'إطار CSS حديث يعتمد على Flexbox بدون JavaScript.',
    descEn: 'Modern CSS framework based on Flexbox with zero JS.',
    htmlTag: '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bulma@1.0.2/css/bulma.min.css" />',
    esmImport: '',
    detectRe: /bulma/i,
  },
  {
    id: 'fontawesome',
    name: 'Font Awesome',
    npmName: '@fortawesome/fontawesome-free',
    category: 'icons',
    version: '6.5.2',
    publisher: 'Fonticons',
    descAr: 'مكتبة الأيقونات الأشهر للويب (أكثر من 2000 أيقونة مجانية).',
    descEn: 'Icon toolkit with 2,000+ free crisp vector icons.',
    htmlTag: '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.2/css/all.min.css" />',
    esmImport: '',
    detectRe: /font-awesome|fontawesome/i,
  },
  {
    id: 'lucide',
    name: 'Lucide Icons',
    npmName: 'lucide',
    category: 'icons',
    version: '0.453.0',
    publisher: 'Lucide Contributors',
    descAr: 'أيقونات خفيفة وحديثة ومناسبة للتطبيقات العصرية.',
    descEn: 'Crisp, lightweight open-source icon library.',
    htmlTag: '<script src="https://unpkg.com/lucide@latest"></script>',
    esmImport: "import * as lucide from 'https://esm.sh/lucide';",
    detectRe: /unpkg\.com\/lucide|esm\.sh\/lucide/i,
  },
  {
    id: 'bootstrap-icons',
    name: 'Bootstrap Icons',
    npmName: 'bootstrap-icons',
    category: 'icons',
    version: '1.11.3',
    publisher: 'Bootstrap Team',
    descAr: 'أكثر من 2000 أيقونة SVG عالية الجودة بصيغة خطوط CSS.',
    descEn: '2,000+ open-source SVG webfont icons.',
    htmlTag: '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" />',
    esmImport: '',
    detectRe: /bootstrap-icons/i,
  },
  {
    id: 'react',
    name: 'React + ReactDOM',
    npmName: 'react',
    category: 'frameworks',
    version: '18.3.1',
    publisher: 'Meta Open Source',
    descAr: 'مكتبة بناء واجهات المستخدم التفاعلية بالمكونات.',
    descEn: 'Declarative component library for building web user interfaces.',
    htmlTag: '<script crossorigin src="https://unpkg.com/react@18/umd/react.production.min.js"></script>\n<script crossorigin src="https://unpkg.com/react-dom@18/umd/react-dom.production.min.js"></script>',
    esmImport: "import React from 'https://esm.sh/react@18';",
    detectRe: /unpkg\.com\/react@|esm\.sh\/react@/i,
  },
  {
    id: 'vue',
    name: 'Vue 3',
    npmName: 'vue',
    category: 'frameworks',
    version: '3.5.12',
    publisher: 'Evan You',
    descAr: 'إطار عمل تدريجي مرن لبناء تطبيقات الويب التفاعلية.',
    descEn: 'Progressive JavaScript framework for reactive web UIs.',
    htmlTag: '<script src="https://unpkg.com/vue@3/dist/vue.global.prod.js"></script>',
    esmImport: "import { createApp } from 'https://esm.sh/vue@3';",
    detectRe: /unpkg\.com\/vue@3|esm\.sh\/vue@3/i,
  },
  {
    id: 'alpinejs',
    name: 'Alpine.js',
    npmName: 'alpinejs',
    category: 'frameworks',
    version: '3.14.1',
    publisher: 'Caleb Porzio',
    descAr: 'تفاعلية خفيفة داخل HTML مباشرة بأسلوب x-data و x-on.',
    descEn: 'Lightweight reactive directives directly inside HTML markup.',
    htmlTag: '<script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.14.1/dist/cdn.min.js"></script>',
    esmImport: "import Alpine from 'https://esm.sh/alpinejs';",
    detectRe: /alpinejs/i,
  },
  {
    id: 'htmx',
    name: 'HTMX',
    npmName: 'htmx.org',
    category: 'frameworks',
    version: '2.0.2',
    publisher: 'Big Sky Software',
    descAr: 'تحديث أجزاء الصفحة وطلبات AJAX عبر سمات HTML فقط.',
    descEn: 'Modern hypermedia attributes for AJAX, transitions, and swaps.',
    htmlTag: '<script src="https://unpkg.com/htmx.org@2.0.2"></script>',
    esmImport: '',
    detectRe: /htmx\.org/i,
  },
  {
    id: 'preact',
    name: 'Preact',
    npmName: 'preact',
    category: 'frameworks',
    version: '10.24.3',
    publisher: 'Jason Miller',
    descAr: 'بديل فائق الخفة بحجم 3KB متوافق مع واجهة React.',
    descEn: 'Fast 3kB alternative to React with the same modern API.',
    htmlTag: '<script type="module">import { h, render } from "https://esm.sh/preact"; window.preact = { h, render };</script>',
    esmImport: "import { h, render } from 'https://esm.sh/preact';",
    detectRe: /esm\.sh\/preact/i,
  },
  {
    id: 'chartjs',
    name: 'Chart.js',
    npmName: 'chart.js',
    category: 'charts',
    version: '4.4.3',
    publisher: 'Chart.js Contributors',
    descAr: 'رسوم بيانية تفاعلية (أعمدة، خطوط، دوائر) عبر Canvas.',
    descEn: 'Simple, flexible HTML5 Canvas charts for dashboards.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.3/dist/chart.umd.min.js"></script>',
    esmImport: "import Chart from 'https://esm.sh/chart.js/auto';",
    detectRe: /chart\.js|chart\.umd/i,
  },
  {
    id: 'echarts',
    name: 'Apache ECharts',
    npmName: 'echarts',
    category: 'charts',
    version: '5.5.1',
    publisher: 'Apache Software Foundation',
    descAr: 'مخططات ولوحات بيانات احترافية متقدمة تدعم البيانات الضخمة.',
    descEn: 'Enterprise-grade visualization and interactive charting library.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/echarts@5.5.1/dist/echarts.min.js"></script>',
    esmImport: "import * as echarts from 'https://esm.sh/echarts';",
    detectRe: /echarts/i,
  },
  {
    id: 'd3js',
    name: 'D3.js',
    npmName: 'd3',
    category: 'charts',
    version: '7.9.0',
    publisher: 'Mike Bostock',
    descAr: 'أقوى مكتبة لربط البيانات برسومات SVG وCanvas التفاعلية.',
    descEn: 'Data-driven document visualization toolkit for SVG & Canvas.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/d3@7.9.0/dist/d3.min.js"></script>',
    esmImport: "import * as d3 from 'https://esm.sh/d3';",
    detectRe: /d3@7|esm\.sh\/d3/i,
  },
  {
    id: 'threejs',
    name: 'Three.js',
    npmName: 'three',
    category: 'charts',
    version: '0.168.0',
    publisher: 'mrdoob',
    descAr: 'رسومات ومشاهد ثلاثية الأبعاد 3D داخل المتصفح عبر WebGL.',
    descEn: 'JavaScript 3D WebGL scene and geometry library.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/three@0.168.0/build/three.min.js"></script>',
    esmImport: "import * as THREE from 'https://esm.sh/three';",
    detectRe: /three@|esm\.sh\/three/i,
  },
  {
    id: 'leaflet',
    name: 'Leaflet Maps',
    npmName: 'leaflet',
    category: 'charts',
    version: '1.9.4',
    publisher: 'Vladimir Agafonkin',
    descAr: 'خرائط تفاعلية مفتوحة المصدر خفيفة وسهلة التضمين.',
    descEn: 'Lightweight mobile-friendly interactive maps.',
    htmlTag:
      '<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />\n<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>',
    esmImport: "import L from 'https://esm.sh/leaflet';",
    detectRe: /leaflet/i,
  },
  {
    id: 'gsap',
    name: 'GSAP',
    npmName: 'gsap',
    category: 'animation',
    version: '3.12.5',
    publisher: 'GreenSock',
    descAr: 'أقوى مكتبة تحريك احترافي وسلس لعناصر الواجهة.',
    descEn: 'High-performance JavaScript animation library.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>',
    esmImport: "import gsap from 'https://esm.sh/gsap';",
    detectRe: /gsap/i,
  },
  {
    id: 'animejs',
    name: 'Anime.js',
    npmName: 'animejs',
    category: 'animation',
    version: '3.2.2',
    publisher: 'Julian Garnier',
    descAr: 'محرك تحريك خفيف ومرن للـ CSS وSVG وخصائص JS.',
    descEn: 'Lightweight animation engine for CSS, SVG, and DOM attributes.',
    htmlTag: '<script src="https://cdnjs.cloudflare.com/ajax/libs/animejs/3.2.2/anime.min.js"></script>',
    esmImport: "import anime from 'https://esm.sh/animejs';",
    detectRe: /animejs|anime\.min\.js/i,
  },
  {
    id: 'animatecss',
    name: 'Animate.css',
    npmName: 'animate.css',
    category: 'animation',
    version: '4.1.1',
    publisher: 'Daniel Eden',
    descAr: 'حركات CSS جاهزة بكتابة اسم الصنف فقط (fadeIn, bounce...).',
    descEn: 'Ready-to-use cross-browser CSS animations.',
    htmlTag: '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css" />',
    esmImport: '',
    detectRe: /animate\.css|animate\.min\.css/i,
  },
  {
    id: 'confetti',
    name: 'Canvas Confetti',
    npmName: 'canvas-confetti',
    category: 'animation',
    version: '1.9.3',
    publisher: 'Kiril Vatev',
    descAr: 'تأثيرات احتفالية سريعة عند إتمام المهام أو الفوز.',
    descEn: 'Performant celebratory confetti effects in browser canvas.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/canvas-confetti@1.9.3/dist/confetti.browser.min.js"></script>',
    esmImport: "import confetti from 'https://esm.sh/canvas-confetti';",
    detectRe: /canvas-confetti/i,
  },
  {
    id: 'sweetalert2',
    name: 'SweetAlert2',
    npmName: 'sweetalert2',
    category: 'ui',
    version: '11.14.0',
    publisher: 'Limon Monte',
    descAr: 'نوافذ تنبيه وتأكيد أنيقة وقابلة للتخصيص بدلاً من alert.',
    descEn: 'Accessible, customizable replacement for browser alert modals.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/sweetalert2@11"></script>',
    esmImport: "import Swal from 'https://esm.sh/sweetalert2';",
    detectRe: /sweetalert2/i,
  },
  {
    id: 'swiper',
    name: 'Swiper Slider',
    npmName: 'swiper',
    category: 'ui',
    version: '11.1.14',
    publisher: 'Vladimir Kharlampidi',
    descAr: 'سلايدر لمسي متجاوب لعرض الصور والبطاقات.',
    descEn: 'Modern touch slider and carousel for mobile and desktop.',
    htmlTag:
      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.css" />\n<script src="https://cdn.jsdelivr.net/npm/swiper@11/swiper-bundle.min.js"></script>',
    esmImport: "import Swiper from 'https://esm.sh/swiper';",
    detectRe: /swiper/i,
  },
  {
    id: 'sortablejs',
    name: 'SortableJS',
    npmName: 'sortablejs',
    category: 'ui',
    version: '1.15.3',
    publisher: 'RubaXa',
    descAr: 'مكتبة السحب والإفلات (Drag & Drop) لترتيب القوائم واللوحات.',
    descEn: 'Reorderable drag-and-drop lists for Kanban boards and UI.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/sortablejs@1.15.3/Sortable.min.js"></script>',
    esmImport: "import Sortable from 'https://esm.sh/sortablejs';",
    detectRe: /sortablejs|Sortable\.min/i,
  },
  {
    id: 'axios',
    name: 'Axios',
    npmName: 'axios',
    category: 'utils',
    version: '1.7.7',
    publisher: 'Matt Zabriskie',
    descAr: 'عميل HTTP موثوق وسهل لإرسال طلبات الشبكة وواجهات API.',
    descEn: 'Promise-based HTTP client for browser API requests.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/axios@1.7.7/dist/axios.min.js"></script>',
    esmImport: "import axios from 'https://esm.sh/axios';",
    detectRe: /axios/i,
  },
  {
    id: 'zod',
    name: 'Zod Schema Validation',
    npmName: 'zod',
    category: 'utils',
    version: '3.23.8',
    publisher: 'Colin McDonnell',
    descAr: 'التحقق من صحة البيانات والنماذج مع دعم TypeScript.',
    descEn: 'TypeScript-first schema validation with static type inference.',
    htmlTag: '<script type="module">import { z } from "https://esm.sh/zod"; window.z = z;</script>',
    esmImport: "import { z } from 'https://esm.sh/zod';",
    detectRe: /esm\.sh\/zod/i,
  },
  {
    id: 'dayjs',
    name: 'Day.js',
    npmName: 'dayjs',
    category: 'utils',
    version: '1.11.13',
    publisher: 'iamkun',
    descAr: 'مكتبة خفيفة جداً لتنسيق وحساب التواريخ والأوقات.',
    descEn: 'Minimalist 2KB date and time parsing/formatting library.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/dayjs@1.11.13/dayjs.min.js"></script>',
    esmImport: "import dayjs from 'https://esm.sh/dayjs';",
    detectRe: /dayjs/i,
  },
  {
    id: 'lodash',
    name: 'Lodash',
    npmName: 'lodash',
    category: 'utils',
    version: '4.17.21',
    publisher: 'John-David Dalton',
    descAr: 'دوال مساعدة متقدمة للمصفوفات والكائنات والـ debounce.',
    descEn: 'Utility functions for arrays, objects, and debouncing.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/lodash@4.17.21/lodash.min.js"></script>',
    esmImport: "import _ from 'https://esm.sh/lodash';",
    detectRe: /lodash/i,
  },
  {
    id: 'zustand',
    name: 'Zustand State',
    npmName: 'zustand',
    category: 'utils',
    version: '5.0.1',
    publisher: 'Poimandres',
    descAr: 'إدارة حالة التطبيق ببساطة وسرعة فائقة لتطبيقات React/JS.',
    descEn: 'Bear necessities state management for React & JS apps.',
    htmlTag: '<script type="module">import { create } from "https://esm.sh/zustand"; window.zustandCreate = create;</script>',
    esmImport: "import { create } from 'https://esm.sh/zustand';",
    detectRe: /esm\.sh\/zustand/i,
  },
  {
    id: 'marked',
    name: 'Marked',
    npmName: 'marked',
    category: 'utils',
    version: '14.1.2',
    publisher: 'Christopher Jeffrey',
    descAr: 'محول سريع لنصوص Markdown إلى HTML نظيف.',
    descEn: 'Fast Markdown parser and HTML compiler.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/marked/marked.min.js"></script>',
    esmImport: "import { marked } from 'https://esm.sh/marked';",
    detectRe: /marked/i,
  },
  {
    id: 'supabase',
    name: 'Supabase JS Client',
    npmName: '@supabase/supabase-js',
    category: 'utils',
    version: '2.45.4',
    publisher: 'Supabase',
    descAr: 'عميل قواعد البيانات والمصادقة والتخزين السحابي من Supabase.',
    descEn: 'Isomorphic JavaScript client for Supabase Auth, DB, and Storage.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2"></script>',
    esmImport: "import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';",
    detectRe: /@supabase\/supabase-js/i,
  },
  {
    id: 'socketio',
    name: 'Socket.IO Client',
    npmName: 'socket.io-client',
    category: 'utils',
    version: '4.8.0',
    publisher: 'Guillermo Rauch',
    descAr: 'اتصال WebSocket لحظي في الوقت الحقيقي للدردشة والتعاون.',
    descEn: 'Real-time bidirectional event-based communication client.',
    htmlTag: '<script src="https://cdn.socket.io/4.8.0/socket.io.min.js"></script>',
    esmImport: "import { io } from 'https://esm.sh/socket.io-client';",
    detectRe: /socket\.io/i,
  },
  // ===== EXPANDED CSS, ICONS, FRAMEWORKS, UI, 3D/GAMES & UTILS =====
  {
    id: 'picocss',
    name: 'Pico.css (Minimalist)',
    npmName: '@picocss/pico',
    category: 'css',
    version: '2.0.6',
    publisher: 'Pico Labs',
    descAr: 'تنسيق أنيق وفوري لعناصر HTML الدلالية دون الحاجة لكتابة أصناف CSS.',
    descEn: 'Minimal classless CSS framework for clean semantic HTML instantly.',
    htmlTag: '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@picocss/pico@2/css/pico.min.css" />',
    esmImport: '',
    detectRe: /@picocss\/pico/i,
  },
  {
    id: 'uikit',
    name: 'UIkit Framework',
    npmName: 'uikit',
    category: 'css',
    version: '3.21.13',
    publisher: 'YOOtheme',
    descAr: 'إطار واجهات أمامية متكامل مع شبكة وأزرار ومودال وسلايدر.',
    descEn: 'Lightweight modular front-end UI framework with rich JS components.',
    htmlTag:
      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/uikit@3.21.13/dist/css/uikit.min.css" />\n<script src="https://cdn.jsdelivr.net/npm/uikit@3.21.13/dist/js/uikit.min.js"></script>',
    esmImport: '',
    detectRe: /uikit/i,
  },
  {
    id: 'materialize',
    name: 'Materialize CSS',
    npmName: 'materialize-css',
    category: 'css',
    version: '1.0.0',
    publisher: 'Materialize',
    descAr: 'إطار تصميم متجاوب مبني على قواعد Material Design من جوجل.',
    descEn: 'Modern responsive CSS framework based on Material Design.',
    htmlTag:
      '<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/materialize/1.0.0/css/materialize.min.css" />\n<script src="https://cdnjs.cloudflare.com/ajax/libs/materialize/1.0.0/js/materialize.min.js"></script>',
    esmImport: '',
    detectRe: /materialize/i,
  },
  {
    id: 'remixicon',
    name: 'Remix Icon',
    npmName: 'remixicon',
    category: 'icons',
    version: '4.5.0',
    publisher: 'Remix Design',
    descAr: 'أكثر من 2800 أيقونة خطية وممتلئة متناسقة بدقة للواجهات العربية والإنجليزية.',
    descEn: 'Over 2,800 crisp neutral-style open-source system icons.',
    htmlTag: '<link href="https://cdn.jsdelivr.net/npm/remixicon@4.5.0/fonts/remixicon.css" rel="stylesheet" />',
    esmImport: '',
    detectRe: /remixicon/i,
  },
  {
    id: 'tabler-icons',
    name: 'Tabler Icons',
    npmName: '@tabler/icons-webfont',
    category: 'icons',
    version: '3.19.0',
    publisher: 'Tabler',
    descAr: 'مجموعة 5000+ أيقونة SVG أنيقة بسمك خط متناسق للوحات التحكم.',
    descEn: '5,000+ pixel-perfect free SVG icons designed for dashboards.',
    htmlTag: '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@tabler/icons-webfont@latest/dist/tabler-icons.min.css" />',
    esmImport: '',
    detectRe: /tabler-icons/i,
  },
  {
    id: 'boxicons',
    name: 'Boxicons',
    npmName: 'boxicons',
    category: 'icons',
    version: '2.1.4',
    publisher: 'Atisa',
    descAr: 'أيقونات ويب بسيطة وخفيفة جداً بتصنيفات Regular وSolid وLogos.',
    descEn: 'High-quality simple web icons with regular, solid, and brand logos.',
    htmlTag: '<link href="https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css" rel="stylesheet" />',
    esmImport: '',
    detectRe: /boxicons/i,
  },
  {
    id: 'solidjs',
    name: 'SolidJS',
    npmName: 'solid-js',
    category: 'frameworks',
    version: '1.9.3',
    publisher: 'Ryan Carniato',
    descAr: 'مكتبة واجهات فائقة السرعة بتفاعلية دقيقة بدون Virtual DOM.',
    descEn: 'Fine-grained reactive JavaScript UI library with zero Virtual DOM overhead.',
    htmlTag: '<script type="module">import { createSignal } from "https://esm.sh/solid-js"; window.solidCreateSignal = createSignal;</script>',
    esmImport: "import { createSignal, createEffect } from 'https://esm.sh/solid-js';",
    detectRe: /esm\.sh\/solid-js/i,
  },
  {
    id: 'lit',
    name: 'Lit Web Components',
    npmName: 'lit',
    category: 'frameworks',
    version: '3.2.1',
    publisher: 'Google Lit',
    descAr: 'مكتبة رسمية لبناء مكونات ويب قياسية Web Components خفيفة وسريعة.',
    descEn: 'Simple library for building fast, lightweight standard Web Components.',
    htmlTag: '<script type="module">import { LitElement, html, css } from "https://esm.sh/lit"; window.Lit = { LitElement, html, css };</script>',
    esmImport: "import { LitElement, html, css } from 'https://esm.sh/lit';",
    detectRe: /esm\.sh\/lit/i,
  },
  {
    id: 'jquery',
    name: 'jQuery 3.7',
    npmName: 'jquery',
    category: 'frameworks',
    version: '3.7.1',
    publisher: 'OpenJS Foundation',
    descAr: 'المكتبة الكلاسيكية المختصرة للتعامل مع DOM والأحداث وAJAX.',
    descEn: 'Classic concise DOM manipulation, events, and AJAX utility library.',
    htmlTag: '<script src="https://code.jquery.com/jquery-3.7.1.min.js"></script>',
    esmImport: "import $ from 'https://esm.sh/jquery';",
    detectRe: /jquery/i,
  },
  {
    id: 'toastify',
    name: 'Toastify JS',
    npmName: 'toastify-js',
    category: 'ui',
    version: '1.12.0',
    publisher: 'Apoorv Saxena',
    descAr: 'إشعارات Toast عصرية خفيفة وسريعة الإعداد بدون أي اعتماديات.',
    descEn: 'Pure JavaScript toast notification library with zero dependencies.',
    htmlTag:
      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/toastify-js/src/toastify.min.css" />\n<script src="https://cdn.jsdelivr.net/npm/toastify-js"></script>',
    esmImport: "import Toastify from 'https://esm.sh/toastify-js';",
    detectRe: /toastify-js/i,
  },
  {
    id: 'tippyjs',
    name: 'Tippy.js Tooltips',
    npmName: 'tippy.js',
    category: 'ui',
    version: '6.3.7',
    publisher: 'atomiks',
    descAr: 'نوافذ تلميح (Tooltips) وقوائم منبثقة احترافية مبنية فوق Popper.',
    descEn: 'Complete tooltip, popover, dropdown, and menu solution for the web.',
    htmlTag:
      '<script src="https://unpkg.com/@popperjs/core@2"></script>\n<script src="https://unpkg.com/tippy.js@6"></script>',
    esmImport: "import tippy from 'https://esm.sh/tippy.js';",
    detectRe: /tippy\.js/i,
  },
  {
    id: 'aos',
    name: 'AOS (Animate On Scroll)',
    npmName: 'aos',
    category: 'ui',
    version: '2.3.4',
    publisher: 'Michał Sajnóg',
    descAr: 'تحريك العناصر تلقائياً عند التمرير لأسفل الصفحة بسمات HTML بسيطة.',
    descEn: 'Animate elements automatically as you scroll down your page.',
    htmlTag:
      '<link href="https://unpkg.com/aos@2.3.4/dist/aos.css" rel="stylesheet" />\n<script src="https://unpkg.com/aos@2.3.4/dist/aos.js"></script>',
    esmImport: "import AOS from 'https://esm.sh/aos';",
    detectRe: /aos@|unpkg\.com\/aos/i,
  },
  {
    id: 'flatpickr',
    name: 'Flatpickr Date Picker',
    npmName: 'flatpickr',
    category: 'ui',
    version: '4.6.13',
    publisher: 'Gregory Petrosyan',
    descAr: 'منتقي تاريخ ووقت خفيف وسريع ومتعدد اللغات بدون اعتماديات.',
    descEn: 'Lightweight, powerful datetime picker with zero dependencies.',
    htmlTag:
      '<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/flatpickr/dist/flatpickr.min.css" />\n<script src="https://cdn.jsdelivr.net/npm/flatpickr"></script>',
    esmImport: "import flatpickr from 'https://esm.sh/flatpickr';",
    detectRe: /flatpickr/i,
  },
  {
    id: 'prismjs',
    name: 'Prism.js Highlighter',
    npmName: 'prismjs',
    category: 'ui',
    version: '1.29.0',
    publisher: 'Lea Verou',
    descAr: 'تلوين الأكواد البرمجية داخل صفحات التوثيق والمدونات التعليمية.',
    descEn: 'Lightweight extensible syntax highlighter for web pages and docs.',
    htmlTag:
      '<link href="https://cdn.jsdelivr.net/npm/prismjs@1.29.0/themes/prism-tomorrow.min.css" rel="stylesheet" />\n<script src="https://cdn.jsdelivr.net/npm/prismjs@1.29.0/prism.min.js"></script>',
    esmImport: "import Prism from 'https://esm.sh/prismjs';",
    detectRe: /prismjs/i,
  },
  {
    id: 'apexcharts',
    name: 'ApexCharts',
    npmName: 'apexcharts',
    category: 'charts',
    version: '3.54.0',
    publisher: 'ApexCharts',
    descAr: 'مخططات ولوحات بيانات تفاعلية حديثة (Sparklines, Heatmaps, Area).',
    descEn: 'Modern interactive SVG charts for dashboards and analytics.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/apexcharts"></script>',
    esmImport: "import ApexCharts from 'https://esm.sh/apexcharts';",
    detectRe: /apexcharts/i,
  },
  {
    id: 'phaser',
    name: 'Phaser 3 Game Engine',
    npmName: 'phaser',
    category: 'charts',
    version: '3.86.0',
    publisher: 'Photon Storm',
    descAr: 'محرك تطوير ألعاب ثنائية الأبعاد 2D كامل للمتصفح بالفيزياء والسبرايت.',
    descEn: 'Fast, fun HTML5 2D WebGL & Canvas game framework.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/phaser@3.86.0/dist/phaser.min.js"></script>',
    esmImport: "import Phaser from 'https://esm.sh/phaser';",
    detectRe: /phaser/i,
  },
  {
    id: 'lottie',
    name: 'Lottie Web Animations',
    npmName: 'lottie-web',
    category: 'animation',
    version: '5.12.2',
    publisher: 'Airbnb',
    descAr: 'تشغيل رسوميات Lottie JSON المتجهة بسلاسة ودقة عالية في المتصفح.',
    descEn: 'Render After Effects vector animations natively as SVG or Canvas.',
    htmlTag: '<script src="https://cdnjs.cloudflare.com/ajax/libs/lottie-web/5.12.2/lottie.min.js"></script>',
    esmImport: "import lottie from 'https://esm.sh/lottie-web';",
    detectRe: /lottie-web|lottie\.min\.js/i,
  },
  {
    id: 'typedjs',
    name: 'Typed.js Typewriter',
    npmName: 'typed.js',
    category: 'animation',
    version: '2.1.0',
    publisher: 'Matt Boldt',
    descAr: 'تأثير الكتابة التلقائية على الآلة الكاتبة للعناوين والترحيب.',
    descEn: 'Classic smooth typing & deleting animation for headlines.',
    htmlTag: '<script src="https://unpkg.com/typed.js@2.1.0/dist/typed.umd.js"></script>',
    esmImport: "import Typed from 'https://esm.sh/typed.js';",
    detectRe: /typed\.js/i,
  },
  {
    id: 'matterjs',
    name: 'Matter.js 2D Physics',
    npmName: 'matter-js',
    category: 'animation',
    version: '0.20.0',
    publisher: 'Liam Brummitt',
    descAr: 'محرك فيزياء 2D للجاذبية والتصادمات والألعاب والتجارب التفاعلية.',
    descEn: '2D rigid body physics engine for HTML5 canvas games and simulations.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/matter-js@0.20.0/build/matter.min.js"></script>',
    esmImport: "import Matter from 'https://esm.sh/matter-js';",
    detectRe: /matter-js|matter\.min/i,
  },
  {
    id: 'dompurify',
    name: 'DOMPurify Security',
    npmName: 'dompurify',
    category: 'utils',
    version: '3.1.7',
    publisher: 'Cure53',
    descAr: 'تنظيف HTML وحماية تطبيقاتك من ثغرات XSS قبل العرض.',
    descEn: 'Fast, tolerant XSS sanitizer for HTML, MathML, and SVG.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/dompurify@3.1.7/dist/purify.min.js"></script>',
    esmImport: "import DOMPurify from 'https://esm.sh/dompurify';",
    detectRe: /dompurify|purify\.min/i,
  },
  {
    id: 'fusejs',
    name: 'Fuse.js Fuzzy Search',
    npmName: 'fuse.js',
    category: 'utils',
    version: '7.0.0',
    publisher: 'Kiro Risk',
    descAr: 'محرك بحث ذكي وتقريبي (Fuzzy Search) فائق السرعة بدون خادم.',
    descEn: 'Lightweight zero-dependency fuzzy search engine in JavaScript.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/fuse.js@7.0.0"></script>',
    esmImport: "import Fuse from 'https://esm.sh/fuse.js';",
    detectRe: /fuse\.js/i,
  },
  {
    id: 'qrcodejs',
    name: 'QRCode.js Generator',
    npmName: 'qrcode',
    category: 'utils',
    version: '1.5.4',
    publisher: 'Ryan Day',
    descAr: 'توليد رموز QR Code سريعة كصور أو Canvas مباشرة في المتصفح.',
    descEn: 'Generate crisp QR codes directly to Canvas, SVG, or Data URLs.',
    htmlTag: '<script src="https://cdn.jsdelivr.net/npm/qrcode@1.5.4/build/qrcode.min.js"></script>',
    esmImport: "import QRCode from 'https://esm.sh/qrcode';",
    detectRe: /qrcode/i,
  },
];

export const CDN_CATEGORIES = [
  { id: 'all', ar: 'الكل', en: 'All' },
  { id: 'css', ar: 'التصميم و CSS', en: 'CSS & Styling' },
  { id: 'frameworks', ar: 'أطر العمل', en: 'Frameworks' },
  { id: 'icons', ar: 'الأيقونات', en: 'Icons' },
  { id: 'ui', ar: 'مكونات وتفاعل', en: 'UI Components' },
  { id: 'charts', ar: 'رسوم وخرائط 3D', en: 'Charts & 3D' },
  { id: 'animation', ar: 'تحريك', en: 'Animation' },
  { id: 'utils', ar: 'أدوات وSDK', en: 'Utilities & SDKs' },
];

export function buildCustomCdnPackage(rawName = '', extraMeta = {}) {
  const clean = String(rawName || '')
    .trim()
    .replace(/[^a-zA-Z0-9@._/-]/g, '');
  if (!clean) return null;
  const safeVar =
    clean
      .replace(/^@[^/]+\//, '')
      .replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase())
      .replace(/[^a-zA-Z0-9_$]/g, '') || 'pkg';
  const ver = extraMeta.version || 'latest';
  return {
    id: `npm-${clean}`,
    name: clean,
    npmName: clean,
    category: 'utils',
    version: ver,
    publisher: extraMeta.publisher || 'npm registry',
    descAr: extraMeta.desc || `حزمة npm عبر CDN: ${clean}`,
    descEn: extraMeta.desc || `npm package via CDN: ${clean}`,
    htmlTag: `<script type="module">\n  import * as ${safeVar} from 'https://esm.sh/${clean}';\n  window.${safeVar} = ${safeVar};\n</script>`,
    esmImport: `import * as ${safeVar} from 'https://esm.sh/${clean}';`,
    detectRe: new RegExp(`esm\\.sh/${clean.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i'),
  };
}

export async function searchNpmRegistry(query = '', limit = 18) {
  const q = String(query || '').trim();
  if (q.length < 2) return [];
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
  try {
    const res = await fetch(
      `https://registry.npmjs.org/-/v1/search?text=${encodeURIComponent(q)}&size=${Math.min(25, Math.max(5, limit))}`,
      { signal: controller?.signal }
    );
    if (!res.ok) return [];
    const data = await res.json();
    const objs = Array.isArray(data?.objects) ? data.objects : [];
    return objs
      .map((entry) => {
        const p = entry?.package;
        if (!p?.name) return null;
        return buildCustomCdnPackage(p.name, {
          version: p.version || 'latest',
          publisher: p.publisher?.username || p.author?.name || 'npm',
          desc: p.description || '',
        });
      })
      .filter(Boolean);
  } catch {
    return [];
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export function detectInstalledCdnPackages(files = {}) {
  const joined = Object.values(files || {})
    .filter((v) => typeof v === 'string')
    .join('\n');
  let pkgJsonDeps = {};
  if (typeof files['package.json'] === 'string') {
    try {
      const parsed = JSON.parse(files['package.json']);
      pkgJsonDeps = { ...(parsed?.dependencies || {}), ...(parsed?.devDependencies || {}) };
    } catch {}
  }

  const installed = new Set();
  for (const pkg of CDN_CATALOG) {
    if ((pkg.detectRe && pkg.detectRe.test(joined)) || (pkg.npmName && pkgJsonDeps[pkg.npmName])) {
      installed.add(pkg.id);
      if (pkg.npmName) installed.add(pkg.npmName);
    }
  }
  for (const depName of Object.keys(pkgJsonDeps)) {
    installed.add(depName);
    installed.add(`npm-${depName}`);
  }
  return installed;
}

export function injectCdnPackageIntoFiles(files = {}, activeFile = '', pkg, options = {}) {
  if (!pkg) return { files, targetFile: activeFile, insertedSnippet: '', alreadyPresent: false };
  const nextFiles = { ...files };
  const fileNames = Object.keys(nextFiles);
  const { syncPackageJson = false } = options;

  const isActiveJsModule = /\.(js|mjs|ts|jsx|tsx)$/i.test(activeFile) && pkg.esmImport;
  const htmlTarget =
    (/\.(html?|htm)$/i.test(activeFile) ? activeFile : null) ||
    fileNames.find((p) => /^index\.html?$/i.test(p)) ||
    fileNames.find((p) => /\.(html?|htm)$/i.test(p));

  let targetFile = activeFile;
  let insertedSnippet = '';
  let alreadyPresent = false;

  if (pkg.htmlTag && (htmlTarget || !isActiveJsModule)) {
    targetFile = htmlTarget || 'index.html';
    const existing = typeof nextFiles[targetFile] === 'string' ? nextFiles[targetFile] : '';
    insertedSnippet = pkg.htmlTag;
    if (pkg.detectRe && pkg.detectRe.test(existing)) {
      alreadyPresent = true;
    } else {
      let updated;
      if (!existing.trim()) {
        updated = `<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8" />\n  <meta name="viewport" content="width=device-width, initial-scale=1.0" />\n  <title>CodeLab App</title>\n  ${pkg.htmlTag.split('\n').join('\n  ')}\n</head>\n<body>\n  \n</body>\n</html>\n`;
      } else if (/<\/head>/i.test(existing)) {
        updated = existing.replace(/<\/head>/i, `  ${pkg.htmlTag.split('\n').join('\n  ')}\n</head>`);
      } else if (/<head[^>]*>/i.test(existing)) {
        updated = existing.replace(/<head[^>]*>/i, (m) => `${m}\n  ${pkg.htmlTag.split('\n').join('\n  ')}`);
      } else {
        updated = `${pkg.htmlTag}\n${existing}`;
      }
      nextFiles[targetFile] = updated;
    }
  } else {
    targetFile = activeFile && typeof nextFiles[activeFile] === 'string' ? activeFile : 'main.js';
    const existing = typeof nextFiles[targetFile] === 'string' ? nextFiles[targetFile] : '';
    insertedSnippet = pkg.esmImport || pkg.htmlTag || '';
    if (pkg.detectRe && pkg.detectRe.test(existing)) {
      alreadyPresent = true;
    } else {
      nextFiles[targetFile] = existing ? `${insertedSnippet}\n${existing}` : `${insertedSnippet}\n`;
    }
  }

  // Optionally sync package.json dependencies
  const npmKey = pkg.npmName || pkg.name;
  if (syncPackageJson && npmKey) {
    let pkgObj = { name: 'codelab-project', version: '1.0.0', private: true, dependencies: {} };
    if (typeof nextFiles['package.json'] === 'string') {
      try {
        pkgObj = JSON.parse(nextFiles['package.json']);
      } catch {}
    }
    if (!pkgObj.dependencies || typeof pkgObj.dependencies !== 'object') {
      pkgObj.dependencies = {};
    }
    const cleanVer = String(pkg.version || 'latest').replace(/\s.*$/, '');
    pkgObj.dependencies[npmKey] = cleanVer === 'latest' || /x/i.test(cleanVer) ? cleanVer : `^${cleanVer}`;
    nextFiles['package.json'] = `${JSON.stringify(pkgObj, null, 2)}\n`;
  }

  return { files: nextFiles, targetFile, insertedSnippet, alreadyPresent };
}

export function removeCdnPackageFromFiles(files = {}, pkg) {
  if (!pkg) return { files, removedFrom: [] };
  const nextFiles = { ...files };
  const removedFrom = [];

  for (const [fname, content] of Object.entries(nextFiles)) {
    if (typeof content !== 'string') continue;
    let updated = content;

    if (pkg.htmlTag && updated.includes(pkg.htmlTag)) {
      updated = updated.replace(pkg.htmlTag, '');
    }
    if (pkg.esmImport && updated.includes(pkg.esmImport)) {
      updated = updated.replace(pkg.esmImport, '');
    }
    if (pkg.htmlTag) {
      const lines = pkg.htmlTag.split('\n').map((l) => l.trim()).filter(Boolean);
      for (const ln of lines) {
        if (updated.includes(ln)) {
          updated = updated.split('\n').filter((fileLine) => fileLine.trim() !== ln).join('\n');
        }
      }
    }

    updated = updated.replace(/\n{3,}/g, '\n\n');
    if (updated !== content) {
      nextFiles[fname] = updated;
      removedFrom.push(fname);
    }
  }

  const npmKey = pkg.npmName || pkg.name;
  if (npmKey && typeof nextFiles['package.json'] === 'string') {
    try {
      const pkgObj = JSON.parse(nextFiles['package.json']);
      let changed = false;
      if (pkgObj?.dependencies?.[npmKey]) {
        delete pkgObj.dependencies[npmKey];
        changed = true;
      }
      if (pkgObj?.devDependencies?.[npmKey]) {
        delete pkgObj.devDependencies[npmKey];
        changed = true;
      }
      if (changed) {
        nextFiles['package.json'] = `${JSON.stringify(pkgObj, null, 2)}\n`;
        if (!removedFrom.includes('package.json')) removedFrom.push('package.json');
      }
    } catch {}
  }

  return { files: nextFiles, removedFrom };
}
