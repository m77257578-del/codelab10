// Comprehensive Zero-to-Pro Encyclopedia for all 300 languages & technologies:
// Full explanation, properties, use cases, built-in functions, invocation/calling syntax,
// popular libraries/frameworks, progressive examples, and level count (100-300).

import { ALL_LANGUAGE_OPTIONS, getLangMeta } from './workspaces';
import { getLangSyntaxFamily, getLanguageLevelCount } from './languageCurriculum';
import { getDeepProfile } from './languageEncyclopediaData';
export { getLanguageBook } from './w3BookBuilder';

const CATEGORY_PARADIGMS = {
  ar: {
    web: 'تطوير الويب والواجهات التفاعلية (Web & UI)',
    systems: 'برمجة الأنظمة والأداء الفائق (Systems & Core)',
    scripting: 'السكربتات والأتمتة والخوادم (Scripting & Automation)',
    data: 'البيانات والاستعلامات والترميز (Data, Query & Config)',
    ai: 'الذكاء الاصطناعي وعلوم البيانات (AI, ML & Data Science)',
    cloud: 'السحابة والبنية التحتية (Cloud, DevOps & IaC)',
    mobile: 'تطبيقات الموبايل وتطوير الألعاب (Mobile & GameDev)',
    web3: 'الويب 3 والعقود الذكية (Web3 & ZK Proofs)',
  },
  en: {
    web: 'Web & UI Frameworks / Markup',
    systems: 'Systems & Core Programming Language',
    scripting: 'Scripting, Backend & Automation',
    data: 'Data, Query, Markup & Configuration',
    ai: 'AI, Machine Learning & Data Science',
    cloud: 'Cloud, DevOps & Infrastructure as Code',
    mobile: 'Mobile Apps & Game Development',
    web3: 'Web3, Smart Contracts & ZK Circuits',
  },
};

const FAMILY_ECOSYSTEM = {
  js: {
    ar: {
      overview: 'تعتمد على محركات تنفيذ سريعة مثل V8 وBun وDeno مع نموذج البرمجة غير المتزامنة (Event Loop) وتدعم البرمجة الوظيفية والكائنية وإدارة الحزم عبر npm/pnpm.',
      useCases: ['تطبيقات الويب التفاعلية SPA وSSR', 'خوادم الـ API والخدمات المصغرة', 'تطبيقات سطح المكتب والموبايل', 'اختبارات الأتمتة وأدوات CLI'],
      functions: [
        { name: 'console.log()', signature: 'console.log(...data)', desc: 'طباعة القيم والكائنات في وحدة التحكم للتتبع والتصحيح.', example: 'console.log("User:", { id: 1, active: true });' },
        { name: 'Array.prototype.map()', signature: 'arr.map(fn)', desc: 'تحويل كل عنصر في المصفوفة وإرجاع مصفوفة جديدة.', example: '[1, 2, 3].map(n => n * 10);' },
        { name: 'Array.prototype.filter()', signature: 'arr.filter(predicate)', desc: 'تصفية العناصر التي تحقق الشرط فقط.', example: 'users.filter(u => u.active);' },
        { name: 'fetch()', signature: 'await fetch(url, options)', desc: 'إرسال طلبات الشبكة HTTP غير المتزامنة وجلب البيانات.', example: 'const res = await fetch("/api/data");' },
        { name: 'JSON.stringify / parse', signature: 'JSON.stringify(obj)', desc: 'تحويل الكائنات إلى نص JSON والعكس.', example: 'const raw = JSON.stringify({ ok: true });' },
      ],
      invocation: {
        importSyntax: 'import { helper } from "./utils.js";\n// أو في CommonJS:\nconst fs = require("node:fs");',
        callSyntax: 'const result = await computeTotal(items, { tax: 0.15 });',
        runSyntax: 'node app.js   # أو bun run app.ts / deno run app.ts',
        notes: 'تُستدعى الدوال بالأقواس ()، وتُمرر الكائنات كخيارات مرنة، وتُدار العمليات غير المتزامنة عبر async/await.',
      },
      libraries: [
        { name: 'React & Next.js', role: 'بناء واجهات المستخدم وتطبيقات الويب الكاملة' },
        { name: 'Express / Hono / NestJS', role: 'إنشاء خوادم الويب وواجهات API' },
        { name: 'Zod & TypeScript', role: 'التحقق من المخططات وأمان الأنواع' },
        { name: 'Vitest / Playwright', role: 'اختبارات الوحدة والتكامل الشاملة E2E' },
      ],
    },
    en: {
      overview: 'Powered by modern engines (V8, Bun, Deno) with an event-driven, non-blocking I/O loop and rich npm package ecosystem.',
      useCases: ['Interactive Web Apps (SPA & SSR)', 'Backend APIs & Microservices', 'Cross-platform Mobile & Desktop Apps', 'Automation & CLI Tooling'],
      functions: [
        { name: 'console.log()', signature: 'console.log(...data)', desc: 'Print formatted values and objects to stdout/console.', example: 'console.log("User:", { id: 1 });' },
        { name: 'Array.prototype.map()', signature: 'arr.map(fn)', desc: 'Transform every element into a new array.', example: '[1, 2, 3].map(n => n * 10);' },
        { name: 'Array.prototype.filter()', signature: 'arr.filter(fn)', desc: 'Keep only items matching the predicate.', example: 'users.filter(u => u.active);' },
        { name: 'fetch()', signature: 'await fetch(url, opts)', desc: 'Perform asynchronous HTTP requests natively.', example: 'const res = await fetch("/api/data");' },
        { name: 'JSON.stringify / parse', signature: 'JSON.stringify(obj)', desc: 'Serialize/deserialize JSON data.', example: 'JSON.stringify({ ok: true });' },
      ],
      invocation: {
        importSyntax: 'import { helper } from "./utils.js";\n// CommonJS:\nconst fs = require("node:fs");',
        callSyntax: 'const total = await computeTotal(items, { tax: 0.15 });',
        runSyntax: 'node app.js   # or bun run / deno run',
        notes: 'Functions are first-class values invoked with (); async flows use Promises and async/await.',
      },
      libraries: [
        { name: 'React & Next.js', role: 'Component UI and full-stack web rendering' },
        { name: 'Express / Hono / NestJS', role: 'High-throughput REST & GraphQL backends' },
        { name: 'Zod & TypeScript', role: 'Schema validation and static type safety' },
        { name: 'Vitest & Playwright', role: 'Unit, integration, and E2E testing' },
      ],
    },
  },
  python: {
    ar: {
      overview: 'تتميز بصياغة نظيفة تعتمد على المسافات البادئة (Indentation) ومكتبة قياسية ضخمة، وتدعم البرمجة الإجرائية والكائنية والوظيفية مع تكامل عميق مع C/C++ وCUDA.',
      useCases: ['الذكاء الاصطناعي والتعلم العميق (LLM & ML)', 'تحليل البيانات والهندسة العلمية', 'بناء الخوادم عبر FastAPI وDjango', 'الأتمتة والسكربتات والأمن السيبراني'],
      functions: [
        { name: 'print()', signature: 'print(*values, sep=" ", end="\\n")', desc: 'طباعة القيم والنصوص المنسقة (f-strings) إلى المخرجات.', example: 'print(f"Score: {95}%")' },
        { name: 'len() / range()', signature: 'len(seq) / range(start, stop)', desc: 'قياس طول الهياكل وتوليد نطاقات الأعداد للحلقات.', example: 'for i in range(0, 10, 2): print(i)' },
        { name: 'enumerate() / zip()', signature: 'enumerate(iter) / zip(a, b)', desc: 'التكرار مع الفهرس أو دمج قائمتين بالتوازي.', example: 'for idx, val in enumerate(["a", "b"]): print(idx, val)' },
        { name: 'sum() / sorted()', signature: 'sorted(iter, key=..., reverse=...)', desc: 'تجميع الأرقام والترتيب المخصص لأي بنية.', example: 'sorted(users, key=lambda u: u["score"], reverse=True)' },
        { name: 'open()', signature: 'with open(path, "r", encoding="utf-8") as f:', desc: 'قراءة وكتابة الملفات بأمان مع الإغلاق التلقائي.', example: 'with open("data.json") as f: data = json.load(f)' },
      ],
      invocation: {
        importSyntax: 'import math\nfrom datetime import datetime\nimport numpy as np',
        callSyntax: 'result = calculate_metrics(data, normalize=True)',
        runSyntax: 'python3 main.py   # أو داخل المتصفح عبر محرك Pyodide في CodeLab',
        notes: 'تعتمد بايثون على تمرير المعاملات بالاسم (Keyword Arguments) وبنية def لتعريف الدوال وتدعم المزخرفات (@decorators).',
      },
      libraries: [
        { name: 'PyTorch / TensorFlow / JAX', role: 'بناء وتدريب الشبكات العصبية والذكاء الاصطناعي' },
        { name: 'Pandas / Polars / NumPy', role: 'معالجة الجداول والمصفوفات العددية الضخمة' },
        { name: 'FastAPI / Django / Flask', role: 'بناء واجهات API وتطبيقات الويب' },
        { name: 'Pydantic / Requests / Pytest', role: 'التحقق من البيانات والاتصال والاختبارات' },
      ],
    },
    en: {
      overview: 'Clean indentation-based syntax with a huge standard library ("batteries included") and native C/CUDA extensions.',
      useCases: ['AI, Deep Learning & LLMs', 'Data Science & Scientific Computing', 'Backend APIs (FastAPI, Django)', 'Automation, DevOps & Security Scripting'],
      functions: [
        { name: 'print()', signature: 'print(*values, sep=" ", end="\\n")', desc: 'Print formatted output including f-strings.', example: 'print(f"Score: {95}%")' },
        { name: 'len() / range()', signature: 'len(seq) / range(start, stop)', desc: 'Get collection length or generate numeric ranges.', example: 'for i in range(1, 6): print(i)' },
        { name: 'enumerate() / zip()', signature: 'enumerate(iter) / zip(a, b)', desc: 'Iterate with index or pair multiple sequences.', example: 'for i, v in enumerate(["a", "b"]): print(i, v)' },
        { name: 'sorted() / sum()', signature: 'sorted(iter, key=fn)', desc: 'Sort collections with custom key selectors.', example: 'sorted(items, key=lambda x: x["price"])' },
        { name: 'open()', signature: 'with open(path, mode) as f:', desc: 'Context-managed safe file I/O.', example: 'with open("data.json") as f: data = json.load(f)' },
      ],
      invocation: {
        importSyntax: 'import json\nfrom pathlib import Path\nimport numpy as np',
        callSyntax: 'result = process_items(records, strict=True)',
        runSyntax: 'python3 main.py',
        notes: 'Supports positional & keyword arguments, *args/**kwargs, list comprehensions, and @decorators.',
      },
      libraries: [
        { name: 'PyTorch & TensorFlow', role: 'Deep learning and neural networks' },
        { name: 'NumPy, Pandas & Polars', role: 'High-speed numerical & tabular analytics' },
        { name: 'FastAPI & Django', role: 'Modern web & API development' },
        { name: 'Pydantic & Pytest', role: 'Type validation and automated testing' },
      ],
    },
  },
  rust: {
    ar: {
      overview: 'لغة أنظمة مجمّعة (Compiled) تضمن سلامة الذاكرة والتوازي في وقت التجميع عبر نظام الملكية والاستعارة (Ownership & Borrowing) بدون جامع قمامة (No GC).',
      useCases: ['محركات الأنظمة والمتصفحات وقواعد البيانات', 'WebAssembly وأدوات سطر الأوامر السريعة', 'خدمات الويب عالية الأداء', 'العقود الذكية (Solana Anchor & Polkadot ink!)'],
      functions: [
        { name: 'println!()', signature: 'println!("fmt {}", val)', desc: 'ماكرو للطباعة المنسقة مع فحص الأنواع وقت التجميع.', example: 'println!("Total: {}", 42);' },
        { name: 'Vec::new() / push()', signature: 'let mut v = Vec::new();', desc: 'إنشاء مصفوفات ديناميكية قابلة للنمو في الذاكرة.', example: 'let mut nums = vec![1, 2, 3]; nums.push(4);' },
        { name: 'iter().map().collect()', signature: 'iter.map(f).filter(p).collect()', desc: 'معالجة البيانات بدون تكلفة إضافية (Zero-cost Iterators).', example: 'let evens: Vec<_> = (1..10).filter(|x| x % 2 == 0).collect();' },
        { name: 'match / Result / Option', signature: 'match res { Ok(v) => ..., Err(e) => ... }', desc: 'مطابقة الأنماط ومعالجة الأخطاء بأمان تام.', example: 'let val = Some(10).unwrap_or(0);' },
      ],
      invocation: {
        importSyntax: 'use std::collections::HashMap;\nuse crate::models::User;',
        callSyntax: 'let report = service.analyze(&records)?;',
        runSyntax: 'cargo run --release   # تجميع وتشغيل عبر Cargo',
        notes: 'تعتمد Rust على الاستعارة (&T و &mut T) وتمرير الأخطاء بأمان عبر عامل ? والسمات (Traits).',
      },
      libraries: [
        { name: 'Tokio & Axum', role: 'البرمجة غير المتزامنة وخوادم الويب السريعة' },
        { name: 'Serde', role: 'تحويل وتسلسل JSON/YAML/TOML بأعلى سرعة' },
        { name: 'Clap & SQLx', role: 'أدوات سطر الأوامر وقواعد البيانات الآمنة' },
        { name: 'Anchor / ink!', role: 'تطوير عقود Solana وPolkadot الذكية' },
      ],
    },
    en: {
      overview: 'Compiled systems language providing compile-time memory safety and fearless concurrency via Ownership & Borrowing with zero garbage collection.',
      useCases: ['OS Kernels, Browsers & Databases', 'WebAssembly & Ultra-fast CLIs', 'High-throughput Web Services', 'Blockchain Smart Contracts (Solana/Polkadot)'],
      functions: [
        { name: 'println!()', signature: 'println!("fmt {}", val)', desc: 'Compile-time checked formatted stdout macro.', example: 'println!("Total: {}", 42);' },
        { name: 'Vec & Iterators', signature: 'vec.iter().filter(...).collect()', desc: 'Zero-cost functional collection pipelines.', example: 'let evens: Vec<_> = (1..10).filter(|x| x % 2 == 0).collect();' },
        { name: 'match / Result / Option', signature: 'match res { Ok(v) => ..., Err(e) => ... }', desc: 'Exhaustive pattern matching and explicit error handling.', example: 'let v = maybe_num.unwrap_or(0);' },
      ],
      invocation: {
        importSyntax: 'use std::collections::HashMap;\nuse crate::utils::compute;',
        callSyntax: 'let res = engine.execute(&payload)?;',
        runSyntax: 'cargo run --release',
        notes: 'Uses explicit borrowing (&T / &mut T), traits for polymorphism, and ? for error propagation.',
      },
      libraries: [
        { name: 'Tokio & Axum', role: 'Async runtime & web APIs' },
        { name: 'Serde', role: 'Zero-copy serialization/deserialization' },
        { name: 'Clap & SQLx', role: 'CLI parsing & type-checked SQL' },
      ],
    },
  },
  go: {
    ar: {
      overview: 'لغة أنظمة وسحابية صُممت في Google للبساطة، سرعة التجميع، والتزامن المدمج عبر Goroutines وChannels لإنتاج ملف تنفيذي واحد خالٍ من التعقيد.',
      useCases: ['الخدمات السحابية والمصغرة (Microservices)', 'أدوات DevOps مثل Docker وKubernetes', 'بروتوكولات الشبكات والوكلاء (Proxies)', 'خوادم REST وgRPC عالية الكفاءة'],
      functions: [
        { name: 'fmt.Println / fmt.Printf', signature: 'fmt.Printf("%s: %d\\n", name, n)', desc: 'طباعة وتنسيق النصوص إلى المخرجات القياسية.', example: 'fmt.Println("Server listening on :3000")' },
        { name: 'make() / append()', signature: 'make([]T, len, cap)', desc: 'تهيئة الشرائح والخرائط والقنوات وتوسيعها.', example: 'items := append([]string{"a"}, "b")' },
        { name: 'go func() / chan', signature: 'go worker(jobs, results)', desc: 'تشغيل مهام متزامنة خفيفة الوزن والتواصل عبر القنوات.', example: 'ch := make(chan int, 1)' },
        { name: 'defer', signature: 'defer file.Close()', desc: 'ضمان تنفيذ التنظيف عند انتهاء الدالة.', example: 'defer conn.Close()' },
      ],
      invocation: {
        importSyntax: 'import (\n    "fmt"\n    "net/http"\n)',
        callSyntax: 'res, err := service.FetchUser(ctx, userID)',
        runSyntax: 'go run main.go   # أو go build -o app',
        notes: 'تعتمد Go على إرجاع الأخطاء كقيمة صريحة (val, err) واستخدام الواجهات الضمنية (Interfaces).',
      },
      libraries: [
        { name: 'net/http & Gin / Fiber', role: 'بناء خوادم ويب وAPIs سريعة' },
        { name: 'GORM & pgx', role: 'الاتصال بقواعد البيانات' },
        { name: 'Cobra & Viper', role: 'بناء أدوات CLI وإدارة الإعدادات' },
        { name: 'gRPC-Go', role: 'التواصل السريع بين الخدمات المصغرة' },
      ],
    },
    en: {
      overview: 'Statically typed, compiled language created at Google combining fast builds, simple syntax, and lightweight concurrency via Goroutines and Channels.',
      useCases: ['Cloud Microservices & APIs', 'DevOps Tools (Docker, Kubernetes, Terraform)', 'Networking & Proxies', 'High-concurrency Backend Systems'],
      functions: [
        { name: 'fmt.Println / Printf', signature: 'fmt.Printf("%s: %d\\n", k, v)', desc: 'Standard formatted output.', example: 'fmt.Println("Ready!")' },
        { name: 'make / append', signature: 'make(map[string]int)', desc: 'Allocate slices, maps, and channels.', example: 'nums = append(nums, 42)' },
        { name: 'go / chan / defer', signature: 'go worker(ch)', desc: 'Spawn concurrent goroutines and schedule cleanup.', example: 'defer file.Close()' },
      ],
      invocation: {
        importSyntax: 'import (\n    "fmt"\n    "net/http"\n)',
        callSyntax: 'val, err := service.Process(ctx, input)',
        runSyntax: 'go run main.go',
        notes: 'Explicit multi-value error returns (result, err) and implicit interface satisfaction.',
      },
      libraries: [
        { name: 'Gin / Echo / Fiber', role: 'Fast HTTP web frameworks' },
        { name: 'pgx & GORM', role: 'Database drivers & ORMs' },
        { name: 'Cobra & gRPC-Go', role: 'CLI frameworks & RPC services' },
      ],
    },
  },
  sql: {
    ar: {
      overview: 'اللغة القياسية الإعلانية لإدارة واستعلام قواعد البيانات العلائقية والتحليلية، وتضم أوامر الاسترجاع (DQL)، وتعديل البيانات (DML)، وتعريف المخططات (DDL).',
      useCases: ['إدارة قواعد بيانات التطبيقات والمتاجر', 'تحليل البيانات الضخمة وتقارير الأعمال BI', 'تصميم العلاقات والفهارس والمشاهد (Views)', 'استعلامات التحليل النوافذية Window Functions'],
      functions: [
        { name: 'SELECT / WHERE / ORDER BY', signature: 'SELECT cols FROM tbl WHERE cond ORDER BY col', desc: 'استرجاع البيانات وتصفيتها وترتيبها بدقة.', example: 'SELECT name, price FROM products WHERE price > 100;' },
        { name: 'COUNT / SUM / AVG', signature: 'SELECT dept, COUNT(*), AVG(salary) FROM emp GROUP BY dept', desc: 'الدوال التجميعية لحساب الإحصائيات لكل مجموعة.', example: 'SELECT COUNT(*) FROM orders;' },
        { name: 'INNER / LEFT JOIN', signature: 'FROM a JOIN b ON a.id = b.a_id', desc: 'ربط الجداول المرتبطة واسترجاع السجلات المتقابلة.', example: 'SELECT u.name, o.total FROM users u JOIN orders o ON u.id = o.user_id;' },
        { name: 'WITH (CTE) & OVER()', signature: 'WITH cte AS (...) SELECT ROW_NUMBER() OVER (ORDER BY x)', desc: 'الاستعلامات الشائعة والدوال النوافذية المتقدمة.', example: 'SELECT id, SUM(amount) OVER (ORDER BY created_at) FROM ledger;' },
      ],
      invocation: {
        importSyntax: '-- ربط الجداول أو استدعاء المشاهد:\nSELECT * FROM active_users_view;',
        callSyntax: 'CALL update_inventory(101, 5);   -- أو استدعاء دالة مدمجة',
        runSyntax: 'يُنفذ مباشرة داخل محرك SQLite / PostgreSQL / MySQL المدمج في CodeLab',
        notes: 'تعمل SQL بشكل إعلاني: تصف ما تريده من البيانات وليس خطوات الحلقة التكرارية، ويتولى المحسن (Query Planner) أسرع خطة تنفيذ.',
      },
      libraries: [
        { name: 'PostgreSQL & DuckDB', role: 'محركات علائقية وتحليلية فائقة القوة' },
        { name: 'SQLite & LibSQL', role: 'قواعد بيانات خفيفة مدمجة وسريعة' },
        { name: 'Prisma & Drizzle ORM', role: 'ربط SQL بتطبيقات TypeScript بأمان كامل' },
        { name: 'dbt (Data Build Tool)', role: 'هندسة وتحويل البيانات التحليلية' },
      ],
    },
    en: {
      overview: 'Declarative query language for relational and analytical databases covering schema design (DDL), queries (DQL), mutations (DML), and window analytics.',
      useCases: ['Transactional Application Databases', 'Business Intelligence & Analytics', 'Schema Modeling, Indexes & Views', 'Time-series & Window Calculations'],
      functions: [
        { name: 'SELECT / WHERE', signature: 'SELECT cols FROM table WHERE filter', desc: 'Filter and project table records.', example: 'SELECT name FROM users WHERE active = 1;' },
        { name: 'GROUP BY & Aggregates', signature: 'COUNT(*), SUM(col), AVG(col)', desc: 'Summarize grouped rows.', example: 'SELECT role, COUNT(*) FROM users GROUP BY role;' },
        { name: 'JOIN', signature: 'INNER / LEFT JOIN other ON ...', desc: 'Combine normalized tables.', example: 'SELECT * FROM orders o LEFT JOIN users u ON o.user_id = u.id;' },
      ],
      invocation: {
        importSyntax: '-- Query views or CTEs:\nWITH top AS (SELECT * FROM sales) SELECT * FROM top;',
        callSyntax: 'SELECT COALESCE(nickname, name) FROM users;',
        runSyntax: 'Runs live inside the built-in SQL engine in CodeLab',
        notes: 'Declarative execution: describe the desired result set and let the query optimizer choose indexes and join strategies.',
      },
      libraries: [
        { name: 'PostgreSQL / MySQL / SQLite', role: 'Core relational engines' },
        { name: 'DuckDB & dbt', role: 'Columnar OLAP & analytics pipelines' },
        { name: 'Prisma / Drizzle', role: 'Type-safe application ORMs' },
      ],
    },
  },
  markup: {
    ar: {
      overview: 'تعتمد لغات الترميز والقوالب التفاعلية على بناء شجرة العناصر (DOM / Template Tree) لفصل الهيكل الدلالي عن البيانات والتنسيق، مع دعم المكونات وإعادة الاستخدام.',
      useCases: ['تصميم صفحات ومكونات الويب التفاعلية', 'توليد قوالب البريد والتقارير والواجهات', 'تحسين الوصولية (Accessibility) ومحركات البحث SEO', 'دمج البيانات الديناميكية داخل الواجهة'],
      functions: [
        { name: 'الوسوم الدلالية', signature: '<header>, <main>, <section>, <article>', desc: 'تنظيم الصفحة بشكل مفهوم للمتصفح ومحركات البحث.', example: '<main><section><h1>العنوان</h1></section></main>' },
        { name: 'النماذج والمدخلات', signature: '<form>, <input>, <label>, <button>', desc: 'استقبال مدخلات المستخدم والتحقق منها.', example: '<input type="email" required placeholder="name@mail.com" />' },
        { name: 'ربط البيانات والأحداث', signature: 'onClick / @click / {{ variable }}', desc: 'عرض القيم ديناميكياً والتفاعل مع نقرات المستخدم.', example: '<button @click="count++">زيادة: {{ count }}</button>' },
      ],
      invocation: {
        importSyntax: '<link rel="stylesheet" href="styles.css" />\n<script type="module" src="app.js"></script>',
        callSyntax: '<UserCard title="Admin" active={true} />',
        runSyntax: 'يُعرض فوراً في المعاينة الحية (Live Preview) داخل CodeLab',
        notes: 'احرص دائماً على إغلاق الوسوم بشكل صحيح واستخدام سمات alt للصور وaria-label للأزرار.',
      },
      libraries: [
        { name: 'Tailwind CSS / Bootstrap', role: 'تنسيق سريع ومتجاوب للواجهات' },
        { name: 'Vue / Svelte / Astro', role: 'إطارات مكونات وقوالب حديثة' },
        { name: 'HTMX & Alpine.js', role: 'إضافة تفاعلية فورية داخل HTML' },
      ],
    },
    en: {
      overview: 'Markup and template languages structure visual interfaces and dynamic views using semantic elements, attributes, and declarative bindings.',
      useCases: ['Web UI & Component Templates', 'Server-rendered HTML & Emails', 'Accessible & SEO-friendly Layouts', 'Interactive Reactive Views'],
      functions: [
        { name: 'Semantic Tags', signature: '<header>, <main>, <section>, <article>', desc: 'Define clear structural hierarchy.', example: '<main><section><h1>Title</h1></section></main>' },
        { name: 'Forms & Controls', signature: '<form>, <input>, <button>', desc: 'Capture and validate user input.', example: '<input type="text" required />' },
        { name: 'Bindings & Directives', signature: '{{ expr }} / @click', desc: 'Bind dynamic state and events.', example: '<button @click="save()">Save</button>' },
      ],
      invocation: {
        importSyntax: '<link rel="stylesheet" href="styles.css" />\n<script src="app.js"></script>',
        callSyntax: '<MyComponent prop="value" />',
        runSyntax: 'Renders instantly in CodeLab Live Preview',
        notes: 'Keep tags balanced and always include accessibility attributes (alt, label, aria-*).',
      },
      libraries: [
        { name: 'Tailwind CSS & Bootstrap', role: 'Rapid responsive styling' },
        { name: 'Vue, Svelte & Astro', role: 'Modern UI & SSG frameworks' },
        { name: 'HTMX & Alpine.js', role: 'Lightweight HTML-first interactivity' },
      ],
    },
  },
  style: {
    ar: {
      overview: 'تتحكم لغات التنسيق في المظهر البصري، الألوان، التخطيط (Flexbox وGrid)، المتغيرات، التدرجات، والحركات المتجاوبة عبر جميع أحجام الشاشات.',
      useCases: ['بناء أنظمة التصميم Design Systems', 'تصميم تخطيطات متجاوبة للموبايل والكمبيوتر', 'دعم الوضع الداكن والفاتح بالمتغيرات', 'تحريك العناصر بـ Transitions وKeyframes'],
      functions: [
        { name: 'Flexbox & Grid', signature: 'display: grid; grid-template-columns: repeat(3, 1fr);', desc: 'توزيع العناصر في صفوف وأعمدة مرنة.', example: '.grid { display: grid; gap: 1rem; }' },
        { name: 'CSS Variables', signature: ':root { --accent: #0ea5e9; }', desc: 'تخزين الألوان والأحجام وإعادة استخدامها.', example: 'color: var(--accent);' },
        { name: 'calc() / clamp()', signature: 'font-size: clamp(1rem, 2.5vw, 2rem);', desc: 'حساب المقاسات المرنة والمتجاوبة تلقائياً.', example: 'width: calc(100% - 32px);' },
      ],
      invocation: {
        importSyntax: '@import "./tokens.css";\n/* أو عبر HTML: <link rel="stylesheet" href="styles.css"> */',
        callSyntax: '<div class="card card--active">...</div>',
        runSyntax: 'يُترجم تلقائياً (SCSS/Less/CSS) ويظهر في المعاينة الحية',
        notes: 'استخدم خصائص Logical مثل margin-inline وpadding-inline لدعم اللغتين العربية والإنجليزية تلقائياً.',
      },
      libraries: [
        { name: 'Tailwind CSS & PostCSS', role: 'أدوات بناء وتوليد الفئات الحديثة' },
        { name: 'Sass / SCSS & Less', role: 'المعالجات المسبقة للمتغيرات والـ Mixins' },
        { name: 'Lightning CSS', role: 'تجميع وضغط CSS فائق السرعة' },
      ],
    },
    en: {
      overview: 'Style languages control layout (Flexbox, Grid), typography, custom properties, responsive breakpoints, and hardware-accelerated animations.',
      useCases: ['Design Systems & Themes', 'Responsive Multi-Device Grids', 'Dark/Light Mode Tokenization', 'Animations & Micro-interactions'],
      functions: [
        { name: 'Flexbox & CSS Grid', signature: 'display: grid; gap: 1rem;', desc: 'Build 1D and 2D responsive layouts.', example: '.row { display: flex; align-items: center; }' },
        { name: 'Custom Properties', signature: 'var(--token-name)', desc: 'Dynamic themeable design tokens.', example: 'background: var(--surface);' },
        { name: 'clamp() & calc()', signature: 'clamp(min, preferred, max)', desc: 'Fluid typography and sizing.', example: 'font-size: clamp(1rem, 2vw, 1.5rem);' },
      ],
      invocation: {
        importSyntax: '@import "./theme.css";',
        callSyntax: '<div class="card">...</div>',
        runSyntax: 'Auto-compiled (SCSS/Less/CSS) in Live Preview',
        notes: 'Prefer logical properties (padding-inline, margin-block) for seamless RTL/LTR support.',
      },
      libraries: [
        { name: 'Tailwind CSS & PostCSS', role: 'Utility-first & plugin transformations' },
        { name: 'Sass (SCSS) & Less', role: 'Mixins, nesting, and variables' },
      ],
    },
  },
};

function getFamilyEcosystem(family, isEn) {
  const bucket = FAMILY_ECOSYSTEM[family] || FAMILY_ECOSYSTEM.js;
  return bucket[isEn ? 'en' : 'ar'];
}

const SPECIFIC_REFERENCES = {
  html: {
    ar: {
      desc: 'لغة ترميز النص الفائق الأساسية لبناء وتصميم هيكل صفحات الويب وتنسيق المحتوى والعناصر من الصفر إلى الاحتراف.',
      paradigm: 'لغة ترميز هيكلية (Semantic Markup Language)',
      features: ['هيكل العناصر والوسوم الدلالية (HTML5)', 'دعم الوسائط (صور، فيديو، صوت، Canvas وSVG)', 'النماذج والتحقق التلقائي من المدخلات', 'التوافق الكامل مع CSS وJavaScript والوصولية ARIA'],
      keywords: ['<!DOCTYPE>', '<html>', '<head>', '<body>', '<header>', '<main>', '<section>', '<form>', '<input>', '<script>'],
      example: '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="UTF-8">\n  <title>صفحة HTML</title>\n</head>\n<body>\n  <main>\n    <h1>مرحباً بالعالم</h1>\n  </main>\n</body>\n</html>',
    },
    en: {
      desc: 'Standard markup language for creating Web pages and defining their semantic structure and interactive content from zero to mastery.',
      paradigm: 'Semantic Markup Language',
      features: ['Semantic HTML5 element hierarchy', 'Native media embedding (img, video, audio, SVG)', 'Built-in form controls & validation', 'Full CSS, JS & ARIA accessibility support'],
      keywords: ['<!DOCTYPE>', '<html>', '<head>', '<body>', '<header>', '<main>', '<section>', '<form>', '<input>', '<script>'],
      example: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>HTML Page</title>\n</head>\n<body>\n  <main>\n    <h1>Hello World</h1>\n  </main>\n</body>\n</html>',
    },
  },
  js: {
    ar: {
      desc: 'لغة البرمجة الأشهر لتطوير الويب التفاعلي، تشغيل الخوادم في Node.js/Bun/Deno، وبناء التطبيقات الكاملة من الصفر إلى الاحتراف.',
      paradigm: 'ديناميكية متعددة النماذج (Event-Driven / Functional / OOP)',
      features: ['التفاعل الحي مع الـ DOM والأحداث', 'البرمجة غير المتزامنة (Async/Await & Promises)', 'دوال الدرجة الأولى والإغلاق (Closures)', 'دعم الوحدات القياسية ES Modules وWeb Workers'],
      keywords: ['const', 'let', 'function', 'return', 'async', 'await', 'import', 'export', 'class', 'try/catch'],
      example: "const greet = (name) => `مرحباً ${name}!`;\nconsole.log(greet('CodeLab'));\n\nconst numbers = [1, 2, 3, 4];\nconsole.log(numbers.map(n => n * 2));",
    },
    en: {
      desc: 'High-level multi-paradigm language powering interactive browsers, Node.js/Bun/Deno servers, and full-stack apps from zero to pro.',
      paradigm: 'Multi-paradigm: Event-Driven, Functional & OOP',
      features: ['Dynamic DOM manipulation & events', 'Asynchronous Promises & Async/Await', 'First-class functions & closures', 'ES Modules & massive npm ecosystem'],
      keywords: ['const', 'let', 'function', 'return', 'async', 'await', 'import', 'export', 'class', 'try/catch'],
      example: "const greet = (name) => `Hello, ${name}!`;\nconsole.log(greet('CodeLab'));\n\nconst numbers = [1, 2, 3, 4];\nconsole.log(numbers.map(n => n * 2));",
    },
  },
  python: {
    ar: {
      desc: 'لغة برمجة عالية المستوى تتميز بالبساطة والقوة، وتتصدر مجالات الذكاء الاصطناعي، علوم البيانات، تطوير الخوادم، والأتمتة.',
      paradigm: 'مفسرة متعددة النماذج (OOP / Functional / Scripting)',
      features: ['صياغة واضحة وسريعة التعلم', 'مكتبة قياسية غنية (Batteries Included)', 'القوة المطلقة في الذكاء الاصطناعي وتعلم الآلة', 'دعم المزخرفات Decorators وAsyncIO والمولدات'],
      keywords: ['def', 'class', 'import', 'from', 'if', 'elif', 'for', 'while', 'with', 'return', 'lambda', 'async'],
      example: 'def fibonacci(n):\n    a, b = 0, 1\n    out = []\n    for _ in range(n):\n        out.append(a)\n        a, b = b, a + b\n    return out\n\nprint(fibonacci(8))',
    },
    en: {
      desc: 'Clean, expressive general-purpose language leading AI/ML, data science, backend APIs, and automation from zero to mastery.',
      paradigm: 'Multi-paradigm: OOP, Scripting & Functional',
      features: ['Readable indentation-based syntax', 'Extensive standard library', 'Dominant ecosystem for AI & Data Science', 'Decorators, generators & AsyncIO'],
      keywords: ['def', 'class', 'import', 'from', 'if', 'elif', 'for', 'while', 'with', 'return', 'lambda', 'async'],
      example: 'def fibonacci(n):\n    a, b = 0, 1\n    out = []\n    for _ in range(n):\n        out.append(a)\n        a, b = b, a + b\n    return out\n\nprint(fibonacci(8))',
    },
  },
};

function buildProgressiveExamples(langId, label, meta, isEn) {
  const family = getLangSyntaxFamily(langId);
  const baseStarter = (meta?.starter || '').trim();

  if (family === 'python') {
    return [
      {
        level: isEn ? 'Zero / Beginner' : 'من الصفر (الأساسيات)',
        title: isEn ? 'Variables & Output' : 'المتغيرات والطباعة',
        code: `name = "${label}"\nversion = 3\nprint(f"Learning {name} v{version}")`,
      },
      {
        level: isEn ? 'Intermediate' : 'المستوى المتوسط',
        title: isEn ? 'Functions & List Comprehension' : 'الدوال وتصفية القوائم',
        code: `def filter_high(scores, min_val=50):\n    return [s for s in scores if s >= min_val]\n\nprint(filter_high([30, 65, 88, 42, 95]))`,
      },
      {
        level: isEn ? 'Pro / Advanced' : 'الاحتراف (كلاسات ومعالجة)',
        title: isEn ? 'Class & Data Summary' : 'بناء الكلاس وتوليد التقارير',
        code: baseStarter || `class Pipeline:\n    def __init__(self, items):\n        self.items = items\n    def total(self):\n        return sum(self.items)\n\nprint(Pipeline([10, 20, 30]).total())`,
      },
    ];
  }

  if (family === 'sql') {
    return [
      {
        level: isEn ? 'Zero / Beginner' : 'من الصفر (الأساسيات)',
        title: isEn ? 'Basic Query' : 'استعلام SELECT أساسي',
        code: `SELECT id, name, category FROM products WHERE active = 1;`,
      },
      {
        level: isEn ? 'Intermediate' : 'المستوى المتوسط',
        title: isEn ? 'Grouping & Joins' : 'الربط والتجميع GROUP BY',
        code: `SELECT category, COUNT(*) AS count, AVG(price) AS avg_price\nFROM products\nGROUP BY category\nORDER BY count DESC;`,
      },
      {
        level: isEn ? 'Pro / Advanced' : 'الاحتراف (CTE & Window)',
        title: isEn ? 'CTE & Running Totals' : 'الاستعلامات التحليلية المتقدمة',
        code: baseStarter || `WITH ranked AS (\n  SELECT name, price, ROW_NUMBER() OVER (ORDER BY price DESC) AS rn FROM products\n)\nSELECT * FROM ranked WHERE rn <= 5;`,
      },
    ];
  }

  return [
    {
      level: isEn ? 'Zero / Beginner' : 'من الصفر (الأساسيات)',
      title: isEn ? 'Starter Example' : 'البداية من الصفر',
      code: baseStarter || `// ${label} Starter\nconsole.log("Hello ${label}!");`,
    },
    {
      level: isEn ? 'Intermediate' : 'المستوى المتوسط',
      title: isEn ? 'Modular Structure' : 'تنظيم الدوال والبيانات',
      code: family === 'rust'
        ? `fn sum_evens(nums: &[i32]) -> i32 {\n    nums.iter().filter(|&&n| n % 2 == 0).sum()\n}\nfn main() { println!("{}", sum_evens(&[1, 2, 3, 4])); }`
        : family === 'go'
          ? `package main\nimport "fmt"\nfunc add(a, b int) int { return a + b }\nfunc main() { fmt.Println(add(10, 20)) }`
          : family === 'markup'
            ? `<section class="card">\n  <h2>${label} Component</h2>\n  <button type="button">Action</button>\n</section>`
            : family === 'style'
              ? `.panel {\n  display: flex;\n  gap: 12px;\n  padding: 16px;\n}`
              : `function summarize(items) {\n  return items.filter(Boolean).length;\n}\nconsole.log(summarize([true, false, true]));`,
    },
    {
      level: isEn ? 'Pro / Advanced' : 'الاحتراف والمشاريع',
      title: isEn ? 'Production Pattern' : 'نمط إنتاجي متكامل',
      code: baseStarter,
    },
  ];
}

export function getLanguageReference(langId, locale = 'ar') {
  const isEn = locale === 'en';
  const meta = getLangMeta(langId);
  const label = meta?.label || String(langId || '').toUpperCase();
  const cat = meta?.category || 'web';
  const ext = meta?.ext || langId;

  if (meta?.isCustom) {
    const dictData = meta.hasDictionary && meta.dictionary ? meta.dictionary : null;
    const customLevelsCount = meta.hasLevels && Array.isArray(meta.levels) ? meta.levels.length : 0;
    const customDesc = isEn
      ? (meta.descriptionEn || meta.descriptionAr || `Community-created language "${label}" (.${ext}) shared by ${meta.creatorName || 'Community'}.`)
      : (meta.descriptionAr || meta.descriptionEn || `لغة برمجة مخصصة "${label}" (.${ext}) أضافها ${meta.creatorName || 'مطور من المجتمع'} وشاركها مع الجميع.`);

    const customFunctions = Array.isArray(dictData?.functions) ? dictData.functions : [];
    const customKeywords = Array.isArray(dictData?.keywords) ? dictData.keywords : [];
    const customExamples = Array.isArray(dictData?.examples) && dictData.examples.length > 0
      ? dictData.examples.map((ex, i) => ({
          level: ex.level || (isEn ? `Example ${i + 1}` : `مثال ${i + 1}`),
          title: ex.title || label,
          code: ex.code || '',
        }))
      : meta.starter
        ? [{
            level: isEn ? 'Starter' : 'البداية',
            title: isEn ? `${label} Starter Code` : `الكود المبدئي للغة ${label}`,
            code: meta.starter,
          }]
        : [];

    return {
      langId,
      isCustom: true,
      hasCustomDictionary: Boolean(dictData),
      hasCustomLevels: customLevelsCount > 0,
      creatorId: meta.creatorId,
      creatorName: meta.creatorName,
      runMode: meta.runMode || 'none',
      label,
      ext,
      category: cat,
      family: meta.syntaxFamily || 'js',
      totalLevels: customLevelsCount,
      desc: customDesc,
      overview: dictData?.overview || (dictData?.notes || (isEn
        ? 'No custom dictionary overview was added by the creator yet.'
        : 'لم يضف منشئ اللغة شرحاً موسّعاً في القاموس بعد (القاموس اختياري).')),
      paradigm: dictData?.paradigm || CATEGORY_PARADIGMS[isEn ? 'en' : 'ar'][cat] || (isEn ? 'Community Language' : 'لغة مجتمع مخصصة'),
      specs: null,
      features: [
        isEn ? `Custom extension: .${ext}` : `امتداد الملفات المخصص: .${ext}`,
        meta.runMode && meta.runMode !== 'none'
          ? (isEn ? `Execution engine: ${meta.runMode.toUpperCase()}` : `محرك التشغيل: ${meta.runMode.toUpperCase()}`)
          : (isEn ? 'Editor & Reference Mode' : 'وضع التحرير والمرجع المخصص'),
        customLevelsCount > 0
          ? (isEn ? `${customLevelsCount} interactive level(s) included` : `${customLevelsCount} مستويات تفاعلية مرفقة`)
          : (isEn ? 'No custom levels attached (optional)' : 'بدون مستويات مرفقة (اختياري)'),
      ],
      useCases: [],
      dataTypes: null,
      operators: [],
      controlFlow: [],
      functionsAndOop: [],
      errorAndConcurrency: dictData?.notes ? [dictData.notes] : [],
      stdlibCategories: [],
      functions: customFunctions,
      invocation: null,
      libraries: [],
      quirksAndGotchas: [],
      toolingAndSecurity: [],
      keywords: customKeywords,
      examples: customExamples,
      example: meta.starter || '',
    };
  }

  const family = getLangSyntaxFamily(langId);
  const totalCount = ALL_LANGUAGE_OPTIONS.length;
  const totalLevels = getLanguageLevelCount(langId);

  const specific = SPECIFIC_REFERENCES[langId]?.[isEn ? 'en' : 'ar'];
  const deep = getDeepProfile(family, langId, locale);
  const eco = getFamilyEcosystem(family, isEn);
  const examples = buildProgressiveExamples(langId, label, meta, isEn);

  const paradigm =
    specific?.paradigm ||
    CATEGORY_PARADIGMS[isEn ? 'en' : 'ar'][cat] ||
    (isEn ? 'Development Technology' : 'تقنية تطوير متقدمة');

  const desc =
    specific?.desc ||
    (isEn
      ? `Complete Zero-to-Pro encyclopedia covering every major & minor detail, specs, types, operators, edge cases, stdlib APIs, and ${totalLevels} interactive levels for ${label} (.${ext}).`
      : `موسوعة شاملة لكل صغيرة وكبيرة في ${label} (.${ext}) من الصفر للاحتراف: المواصفات الدقيقة، أنواع البيانات، القيم الفارغة، المعاملات، المكتبة القياسية، الأخطاء والتزامن، الحيل الخفية، و${totalLevels} مستوى تفاعلي مصحّح تلقائياً.`);

  const features = specific?.features || (isEn
    ? [
        `Full syntax highlighting & smart editor integration for ${label}`,
        `Automatic file detection via .${ext} & Web Code transpilation`,
        `${totalLevels} progressive interactive challenges with automated grading`,
        '100% offline capable IndexedDB workspace & progress persistence',
      ]
    : [
        `تلوين نحوي دقيق وتكامل كامل داخل المحرر للغة ${label} (.${ext})`,
        'ترجمة تلقائية إلى كود الويب (Web Code) ومعاينة فورية حية',
        `${totalLevels} مستوى تفاعلي متدرج من الصفر للاحتراف مع تصحيح تلقائي`,
        'حفظ دائم للمستويات والإجابات والمشاريع في قاعدة البيانات المحلية',
      ]);

  const mergedKeywords = Array.from(
    new Set([...(specific?.keywords || []), ...(deep?.keywords || [])])
  );

  const example =
    specific?.example ||
    (meta?.starter && meta.starter.trim()) ||
    `// ${label} (.${ext}) — CodeLab IDE (${totalCount} Languages)\nconsole.log("Hello ${label}!");`;

  return {
    langId,
    label,
    ext,
    category: cat,
    family,
    totalLevels,
    desc,
    overview: deep?.overview || eco.overview,
    paradigm,
    specs: deep?.specs || null,
    features,
    useCases: deep?.useCases || eco.useCases,
    dataTypes: deep?.dataTypes || null,
    operators: deep?.operators || [],
    controlFlow: deep?.controlFlow || [],
    functionsAndOop: deep?.functionsAndOop || [],
    errorAndConcurrency: deep?.errorAndConcurrency || [],
    stdlibCategories: deep?.stdlibCategories || [],
    functions: deep?.functions || eco.functions,
    invocation: deep?.invocation || eco.invocation,
    libraries: deep?.libraries || eco.libraries,
    quirksAndGotchas: deep?.quirksAndGotchas || [],
    toolingAndSecurity: deep?.toolingAndSecurity || [],
    keywords: mergedKeywords.length > 0 ? mergedKeywords : ['import', 'export', 'function', 'return', 'const', 'let', 'if', 'else', 'for', 'class'],
    examples,
    example,
  };
}
