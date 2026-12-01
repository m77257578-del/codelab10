// Comprehensive language dictionary, syntax guide, and cheat-sheet data for all 100 languages & technologies

const SPECIFIC_REFERENCES = {
  html: {
    ar: {
      desc: 'لغة ترميز النص الفائق الأساسية لبناء وتصميم هيكل صفحات الويب وتنسيق المحتوى والعناصر.',
      paradigm: 'لغة ترميز (Markup Language)',
      features: ['هيكل العناصر والوسوم', 'دعم الوسائط (صور وفيديو)', 'التوافق مع CSS و JavaScript', 'عناصر دلالية (Semantic HTML5)'],
      keywords: ['<!DOCTYPE>', '<html>', '<head>', '<body>', '<div>', '<section>', '<script>', '<style>'],
      example: '<!DOCTYPE html>\n<html lang="ar" dir="rtl">\n<head>\n  <meta charset="UTF-8">\n  <title>صفحة HTML</title>\n</head>\n<body>\n  <h1>مرحباً بالعالم</h1>\n</body>\n</html>',
    },
    en: {
      desc: 'Standard markup language for creating Web pages and defining their structure and visual content.',
      paradigm: 'Markup Language',
      features: ['Tag-based element hierarchy', 'Media embedding support', 'Seamless CSS & JS integration', 'Semantic HTML5 elements'],
      keywords: ['<!DOCTYPE>', '<html>', '<head>', '<body>', '<div>', '<section>', '<script>', '<style>'],
      example: '<!DOCTYPE html>\n<html lang="en">\n<head>\n  <meta charset="UTF-8">\n  <title>HTML Page</title>\n</head>\n<body>\n  <h1>Hello World</h1>\n</body>\n</html>',
    },
  },
  css: {
    ar: {
      desc: 'لغة تنسيق وتصميم صفحات الويب (Cascading Style Sheets) للتحكم بالألوان، الخطوط، التخطيط والتجاوب.',
      paradigm: 'لغة تنسيق وتصميم (Style Sheet Language)',
      features: ['تنسيق بصري متقدم', 'التخطيط المرن (Flexbox & Grid)', 'التجاوب مع الشاشات (Media Queries)', 'المتغيرات والتحريك (CSS Variables & Animations)'],
      keywords: ['color', 'background', 'margin', 'padding', 'display', 'flex', 'grid', 'font-size'],
      example: 'body {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n  background: #0f172a;\n  color: #f8fafc;\n}\n\n.card {\n  padding: 24px;\n  border-radius: 12px;\n  background: #1e293b;\n}',
    },
    en: {
      desc: 'Style sheet language used for describing the presentation of a document written in HTML.',
      paradigm: 'Style Sheet Language',
      features: ['Advanced visual styling', 'Flexbox & CSS Grid layouts', 'Responsive media queries', 'CSS Variables & keyframe animations'],
      keywords: ['color', 'background', 'margin', 'padding', 'display', 'flex', 'grid', 'font-size'],
      example: 'body {\n  margin: 0;\n  font-family: system-ui, sans-serif;\n  background: #0f172a;\n  color: #f8fafc;\n}\n\n.card {\n  padding: 24px;\n  border-radius: 12px;\n  background: #1e293b;\n}',
    },
  },
  js: {
    ar: {
      desc: 'لغة البرمجة الأشهر لتطوير الويب التفاعلي، تشغيل السكربتات في المتصفح وخوادم Node.js.',
      paradigm: 'لغة ديناميكية، متعددة النماذج (متعددة الأغراض)',
      features: ['التفاعل الحي مع الـ DOM', 'البرمجة غير المتزامنة (Async/Await & Promises)', 'دعم البرمجة الوظيفية وكائنية التوجه', 'مجتمع ضخم ومكتبات واسعة'],
      keywords: ['const', 'let', 'function', 'return', 'async', 'await', 'import', 'export', 'class'],
      example: "const greet = (name) => {\n  console.log(`مرحباً ${name}!`);\n};\n\ngreet('CodeLab');\n\nconst numbers = [1, 2, 3, 4];\nconst doubled = numbers.map(n => n * 2);\nconsole.log(doubled);",
    },
    en: {
      desc: 'High-level, interpreted programming language that powers interactive web pages and backend Node.js.',
      paradigm: 'Multi-paradigm: dynamic, object-oriented, functional',
      features: ['Dynamic DOM manipulation', 'Asynchronous programming with Promises & Async/Await', 'First-class functions and closures', 'Vast ecosystem'],
      keywords: ['const', 'let', 'function', 'return', 'async', 'await', 'import', 'export', 'class'],
      example: "const greet = (name) => {\n  console.log(`Hello, ${name}!`);\n};\n\ngreet('CodeLab');\n\nconst numbers = [1, 2, 3, 4];\nconst doubled = numbers.map(n => n * 2);\nconsole.log(doubled);",
    },
  },
  ts: {
    ar: {
      desc: 'امتداد لـ JavaScript يضيف نظام الأنواع الثابتة (Static Typing) لتحسين جودة الكود واكتشاف الأخطاء مبكراً.',
      paradigm: 'لغة ذات أنواع مكتوبة (Typed Superset of JS)',
      features: ['فحص الأنواع قبل التشغيل', 'واجهات برمجة و أنواع مخصصة (Interfaces & Types)', 'دعم كامل لمميزات ECMAScript الحديثة', 'تجربة تطوير فائقة في المحررات'],
      keywords: ['interface', 'type', 'string', 'number', 'boolean', 'as', 'readonly', 'enum'],
      example: 'interface User {\n  id: number;\n  name: string;\n  role?: string;\n}\n\nconst formatUser = (user: User): string => {\n  return `${user.name} (${user.role || "Member"})`;\n};\n\nconsole.log(formatUser({ id: 1, name: "أحمد", role: "Admin" }));',
    },
    en: {
      desc: 'Strict syntactical superset of JavaScript that adds optional static typing.',
      paradigm: 'Typed Superset of JavaScript',
      features: ['Compile-time type checking', 'Interfaces & custom type aliases', 'Modern ECMAScript feature support', 'Enhanced IDE autocompletion'],
      keywords: ['interface', 'type', 'string', 'number', 'boolean', 'as', 'readonly', 'enum'],
      example: 'interface User {\n  id: number;\n  name: string;\n  role?: string;\n}\n\nconst formatUser = (user: User): string => {\n  return `${user.name} (${user.role || "Member"})`;\n};\n\nconsole.log(formatUser({ id: 1, name: "Alice", role: "Admin" }));',
    },
  },
  python: {
    ar: {
      desc: 'لغة برمجة عالية المستوى تتميز بوضوح وصياغة سهلة القراءة، وتُستخدم في الذكاء الاصطناعي وتحليل البيانات والسكربتات.',
      paradigm: 'كائنية التوجه، وظيفية، إجرائية',
      features: ['صياغة بسيطة تشبه اللغة الإنجليزية', 'مكتبة قياسية هائلة (Batteries included)', 'دعم قوي لعلوم البيانات والتعلم الآلي', 'إدارة تلقائية للذاكرة'],
      keywords: ['def', 'class', 'import', 'from', 'if', 'else', 'for', 'while', 'return', 'lambda'],
      example: 'def fibonacci(n):\n    a, b = 0, 1\n    result = []\n    for _ in range(n):\n        result.append(a)\n        a, b = b, a + b\n    return result\n\nprint(fibonacci(10))',
    },
    en: {
      desc: 'High-level, interpreted programming language known for its clear syntax and readability, widely used in AI and data science.',
      paradigm: 'Multi-paradigm: object-oriented, procedural, functional',
      features: ['Clean English-like syntax', 'Extensive standard library', 'Dominant in AI, data science, and scripting', 'Automatic memory management'],
      keywords: ['def', 'class', 'import', 'from', 'if', 'else', 'for', 'while', 'return', 'lambda'],
      example: 'def fibonacci(n):\n    a, b = 0, 1\n    result = []\n    for _ in range(n):\n        result.append(a)\n        a, b = b, a + b\n    return result\n\nprint(fibonacci(10))',
    },
  },
  sql: {
    ar: {
      desc: 'لغة الاستعلامات المهيكلة (Structured Query Language) لإدارة واستعلام قواعد البيانات العلائقية.',
      paradigm: 'لغة إعلانية (Declarative Query Language)',
      features: ['استعلامات سريعة وقوية', 'إنشاء وتعديل الجداول والعلاقات', 'عمليات التصفية والفرز والتجميع', 'دعم المعاملات (Transactions)'],
      keywords: ['SELECT', 'FROM', 'WHERE', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'JOIN', 'GROUP BY'],
      example: 'CREATE TABLE employees (\n  id INT PRIMARY KEY,\n  name VARCHAR(100),\n  department VARCHAR(50)\n);\n\nSELECT department, COUNT(*) as total\nFROM employees\nGROUP BY department\nORDER BY total DESC;',
    },
    en: {
      desc: 'Standardized programming language specifically designed for managing and querying relational databases.',
      paradigm: 'Declarative Language',
      features: ['Powerful data querying', 'Table creation and schema management', 'Filtering, sorting, and aggregations', 'ACID transaction support'],
      keywords: ['SELECT', 'FROM', 'WHERE', 'INSERT', 'UPDATE', 'DELETE', 'CREATE', 'JOIN', 'GROUP BY'],
      example: 'CREATE TABLE employees (\n  id INT PRIMARY KEY,\n  name VARCHAR(100),\n  department VARCHAR(50)\n);\n\nSELECT department, COUNT(*) as total\nFROM employees\nGROUP BY department\nORDER BY total DESC;',
    },
  },
};

export function getLanguageReference(langId, locale = 'ar') {
  const isEn = locale === 'en';
  const specific = SPECIFIC_REFERENCES[langId]?.[isEn ? 'en' : 'ar'];
  if (specific) return specific;

  // Programmatic rich fallback for all other languages
  const name = langId.toUpperCase();
  return {
    ar: {
      desc: `دليل شامل ومراجع لغة وتقنية ${name} في بيئة تطوير CodeLab IDE.`,
      paradigm: 'لغة برمجة / تقنية تطوير متقدمة',
      features: [
        `تمييز ووسم لغوي دقيق لـ ${name}`,
        'دعم التنفيذ والمعاينة المباشرة',
        'تكامل تام مع مساحة العمل والملفات',
        'جاهزة للعمل بدون إنترنت',
      ],
      keywords: ['import', 'export', 'function', 'class', 'const', 'return', 'main', 'print'],
      example: `// مثال توضيحي بلغة ${name}\n// CodeLab IDE - 100 Languages & Tech\n\nfunction main() {\n    print("مرحباً بك في ${name}");\n}\n\nmain();`,
    },
    en: {
      desc: `Comprehensive reference guide and cheat-sheet for ${name} in CodeLab IDE.`,
      paradigm: 'Programming Language / Development Technology',
      features: [
        `Syntax highlighting & tokenization for ${name}`,
        'Instant local execution & compilation support',
        'Seamless workspace file integration',
        'Fully offline capable',
      ],
      keywords: ['import', 'export', 'function', 'class', 'const', 'return', 'main', 'print'],
      example: `// ${name} Sample Code\n// CodeLab IDE - 100 Languages & Tech\n\nfunction main() {\n    print("Hello from ${name}");\n}\n\nmain();`,
    },
  }[isEn ? 'en' : 'ar'];
}
