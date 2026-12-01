// Live Visual & Runtime Final-Result Preview Builder for Capstone Projects
// Never exposes raw source code; renders only the final UI, table, or execution output.

import { buildWebPreviewDoc, detectHtmlResponse, runCode } from './runner';
import { escapeHtml } from './previewBundler';
import { renderMarkdownToHtml } from './markdownParser';
import { detectLang } from './workspaces';
import { gradeCapstoneSubmission } from './capstoneProjects';

function wrapPreviewShell(title, bodyHtml, extraCss = '', extraScript = '', locale = 'ar', dark = false) {
  const dir = locale === 'en' ? 'ltr' : 'rtl';
  const bg = dark ? '#0b1120' : '#f8fafc';
  const fg = dark ? '#e2e8f0' : '#0f172a';
  return `<!DOCTYPE html>
<html dir="${dir}" lang="${locale === 'en' ? 'en' : 'ar'}">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width,initial-scale=1.0" />
<title>${escapeHtml(title)}</title>
<style>
*{box-sizing:border-box}
body{margin:0;padding:16px;font-family:system-ui,-apple-system,'Segoe UI',sans-serif;background:${bg};color:${fg};line-height:1.55}
${extraCss}
</style>
</head>
<body>
${bodyHtml}
${extraScript ? `<script>${extraScript}<\/script>` : ''}
</body>
</html>`;
}

export function buildCapstoneExpectedPreviewHtml(project, locale = 'ar') {
  const isEn = locale === 'en';
  const slug = project?.slug || '';
  const label = project?.langLabel || project?.langId || 'Code';
  const title = project?.title || (isEn ? 'Capstone Final Result' : 'النتيجة النهائية للمشروع');

  // 1. UI / Markup / Style Capstone Previews (Live interactive web UIs)
  if (slug === 'portfolio_portal') {
    const css = `
      .shell{max-width:760px;margin:0 auto;display:grid;gap:14px}
      .nav{display:flex;align-items:center;justify-content:space-between;padding:10px 14px;border-radius:12px;background:#0f172a;color:#f8fafc}
      .nav-brand{font-weight:700;font-size:14px;color:#38bdf8}
      .nav-links{display:flex;gap:12px;font-size:12px;color:#cbd5e1}
      .hero{padding:20px;border-radius:14px;background:linear-gradient(135deg,#0284c7,#4f46e5);color:#fff;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px}
      .hero h1{margin:0 0 6px;font-size:18px}
      .hero p{margin:0;font-size:12.5px;opacity:.92;max-width:440px}
      .cta{border:0;padding:9px 16px;border-radius:10px;background:#fff;color:#0f172a;font-weight:700;font-size:12px;cursor:pointer}
      .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:10px}
      .card{padding:14px;border-radius:12px;background:#fff;border:1px solid #e2e8f0;box-shadow:0 2px 8px rgba(15,23,42,.04)}
      .card h3{margin:0 0 4px;font-size:13.5px;color:#0f172a}
      .card p{margin:0;font-size:12px;color:#475569}
      .tag{display:inline-block;margin-bottom:6px;padding:2px 8px;border-radius:999px;font-size:10.5px;font-weight:700;background:#e0f2fe;color:#0369a1}
    `;
    const body = `
      <div class="shell">
        <header class="nav">
          <span class="nav-brand">${escapeHtml(label)} Portal</span>
          <nav class="nav-links"><span>${isEn ? 'Home' : 'الرئيسية'}</span><span>${isEn ? 'Features' : 'المميزات'}</span><span>${isEn ? 'Contact' : 'تواصل'}</span></nav>
        </header>
        <section class="hero">
          <div>
            <h1>${isEn ? 'Modern Responsive Portal' : 'بوابة تعريفية احترافية متجاوبة'}</h1>
            <p>${isEn ? 'Semantic structure, fluid CSS grid layout, custom palette tokens, and full accessibility.' : 'هيكل دلالي سليم، شبكة بطاقات متجاوبة، ألوان متناسقة، وسمات وصولية كاملة.'}</p>
          </div>
          <button class="cta" id="ctaBtn">${isEn ? 'Get Started' : 'ابدأ الآن'}</button>
        </section>
        <section class="grid">
          <article class="card"><span class="tag">${isEn ? 'Semantic' : 'دلالي'}</span><h3>${isEn ? 'Clean Layout' : 'تخطيط مرن'}</h3><p>${isEn ? 'Built with CSS Grid & responsive spacing.' : 'مصمم بشبكة Grid/Flex متكيفة مع جميع الشاشات.'}</p></article>
          <article class="card"><span class="tag">${isEn ? 'Tokens' : 'متغيرات'}</span><h3>${isEn ? 'Theme Palette' : 'هوية بصرية'}</h3><p>${isEn ? 'Consistent CSS variables & contrast.' : 'ألوان وتباين مريح باستخدام المتغيرات.'}</p></article>
          <article class="card"><span class="tag">${isEn ? 'A11y' : 'وصولية'}</span><h3>${isEn ? 'Accessible UI' : 'سهولة الوصول'}</h3><p>${isEn ? 'Clear labels, landmarks & focus states.' : 'تسميات واضحة ودعم كامل لقارئات الشاشة.'}</p></article>
        </section>
      </div>
    `;
    const script = `document.getElementById('ctaBtn').onclick=function(){this.textContent=${JSON.stringify(isEn ? '✓ Interactive Ready!' : '✓ التفاعل يعمل بنجاح!')}};`;
    return wrapPreviewShell(title, body, css, script, locale, false);
  }

  if (slug === 'dashboard_ui') {
    const css = `
      .wrap{max-width:760px;margin:0 auto;display:grid;gap:12px}
      .kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}
      .kpi{padding:12px;border-radius:12px;background:#1e293b;border:1px solid #334155}
      .kpi span{font-size:11px;color:#94a3b8;display:block}
      .kpi strong{font-size:18px;color:#f8fafc}
      .bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:space-between}
      .tabs{display:flex;gap:6px}
      .tab{padding:5px 12px;border-radius:8px;border:1px solid #334155;background:#1e293b;color:#cbd5e1;font-size:11.5px;cursor:pointer;font-weight:600}
      .tab.act{background:#0284c7;border-color:#0ea5e9;color:#fff}
      .list{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:10px}
      .item{padding:12px;border-radius:12px;background:#111827;border:1px solid #1f2937}
      .badge{display:inline-block;padding:2px 8px;border-radius:999px;font-size:10px;font-weight:700;margin-top:6px}
      .ok{background:rgba(16,185,129,.18);color:#34d399}
      .run{background:rgba(56,189,248,.18);color:#38bdf8}
    `;
    const body = `
      <div class="wrap">
        <div class="kpis">
          <div class="kpi"><span>${isEn ? 'Active Tasks' : 'المهام النشطة'}</span><strong>14</strong></div>
          <div class="kpi"><span>${isEn ? 'Completed' : 'المكتملة'}</span><strong>38</strong></div>
          <div class="kpi"><span>${isEn ? 'Success Rate' : 'نسبة الإنجاز'}</span><strong>96%</strong></div>
        </div>
        <div class="bar">
          <div class="tabs">
            <button class="tab act" data-f="all">${isEn ? 'All' : 'الكل'}</button>
            <button class="tab" data-f="active">${isEn ? 'Active' : 'نشط'}</button>
            <button class="tab" data-f="done">${isEn ? 'Done' : 'مكتمل'}</button>
          </div>
        </div>
        <div class="list" id="cards"></div>
      </div>
    `;
    const script = `
      const items=[
        {t:${JSON.stringify(isEn ? 'API Gateway Monitor' : 'مراقبة بوابة الواجهات')},s:'active'},
        {t:${JSON.stringify(isEn ? 'Billing Sync Worker' : 'مزامنة الفواتير')},s:'done'},
        {t:${JSON.stringify(isEn ? 'Search Cache Index' : 'فهرس البحث المؤقت')},s:'active'},
        {t:${JSON.stringify(isEn ? 'Auth Audit Pipeline' : 'تدقيق الصلاحيات')},s:'done'}
      ];
      function draw(f){
        const el=document.getElementById('cards');
        el.innerHTML=items.filter(x=>f==='all'||x.s===f).map(x=>'<div class="item"><strong>'+x.t+'</strong><div><span class="badge '+(x.s==='done'?'ok':'run')+'">'+(x.s==='done'?${JSON.stringify(isEn ? 'Completed' : 'مكتمل')}:${JSON.stringify(isEn ? 'Active' : 'نشط')})+'</span></div></div>').join('');
      }
      draw('all');
      document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{
        document.querySelectorAll('.tab').forEach(x=>x.classList.remove('act'));
        b.classList.add('act');draw(b.dataset.f);
      });
    `;
    return wrapPreviewShell(title, body, css, script, locale, true);
  }

  if (slug === 'design_system') {
    const css = `
      :root{--bg:#f8fafc;--card:#ffffff;--txt:#0f172a;--muted:#475569;--bd:#e2e8f0;--pri:#0284c7}
      body.dark{--bg:#0b1120;--card:#111827;--txt:#f8fafc;--muted:#94a3b8;--bd:#1e293b;--pri:#38bdf8;background:var(--bg);color:var(--txt)}
      .sys{max-width:740px;margin:0 auto;display:grid;gap:12px}
      .box{padding:14px;border-radius:14px;background:var(--card);border:1px solid var(--bd);display:grid;gap:10px}
      .top{display:flex;justify-content:space-between;align-items:center}
      .btn{padding:7px 14px;border-radius:9px;border:0;font-weight:700;font-size:12px;cursor:pointer}
      .btn-p{background:var(--pri);color:#fff}
      .btn-s{background:transparent;border:1px solid var(--bd);color:var(--txt)}
      .swatches{display:flex;gap:8px;flex-wrap:wrap}
      .sw{padding:6px 12px;border-radius:8px;font-size:11px;font-weight:700;color:#fff}
    `;
    const body = `
      <div class="sys">
        <div class="box">
          <div class="top">
            <strong>${isEn ? 'Design System Tokens & Theme' : 'نظام التصميم والثيمات (فاتح / داكن)'}</strong>
            <button class="btn btn-p" id="themeBtn">${isEn ? 'Toggle Theme' : 'تبديل الفاتح / الداكن'}</button>
          </div>
          <div class="swatches">
            <span class="sw" style="background:#0284c7">Primary</span>
            <span class="sw" style="background:#10b981">Success</span>
            <span class="sw" style="background:#7c3aed">Accent</span>
            <span class="sw" style="background:#f59e0b">Warning</span>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <button class="btn btn-p">${isEn ? 'Primary Action' : 'زر أساسي'}</button>
            <button class="btn btn-s">${isEn ? 'Secondary Action' : 'زر ثانوي'}</button>
          </div>
        </div>
      </div>
    `;
    const script = `document.getElementById('themeBtn').onclick=()=>document.body.classList.toggle('dark');`;
    return wrapPreviewShell(title, body, css, script, locale, false);
  }

  // 2. SQL Final Output Tables (Zero SQL code shown — only final result tables!)
  if (project?.family === 'sql') {
    const css = `
      .board{max-width:760px;margin:0 auto;display:grid;gap:12px}
      .hdr{display:flex;justify-content:space-between;align-items:center;padding:10px 14px;border-radius:10px;background:#1e293b;border:1px solid #334155;font-size:12.5px}
      .pill{padding:2px 9px;border-radius:999px;background:rgba(16,185,129,.18);color:#34d399;font-size:11px;font-weight:700}
      table{width:100%;border-collapse:collapse;background:#111827;border:1px solid #1e293b;border-radius:10px;overflow:hidden;font-size:12px}
      th,td{padding:8px 12px;border-bottom:1px solid #1e293b;text-align:start}
      th{background:#1e293b;color:#38bdf8;font-weight:700}
      tr:last-child td{border-bottom:0}
    `;
    const rows =
      slug === 'analytics_cte'
        ? [
            ['#1', isEn ? 'Enterprise Cloud' : 'الباقة المؤسسية', '$4,820.00', '42%'],
            ['#2', isEn ? 'Pro Workspace' : 'الباقة الاحترافية', '$3,190.00', '28%'],
            ['#3', isEn ? 'Starter Plan' : 'الباقة الأساسية', '$1,650.00', '15%'],
          ]
        : slug === 'ledger_tx'
          ? [
              ['TX-901', isEn ? 'Main Vault' : 'الخزينة الرئيسية', '+$2,400.00', 'COMMITTED ✓'],
              ['TX-902', isEn ? 'Escrow Reserve' : 'حساب الضمان', '+$850.00', 'COMMITTED ✓'],
              ['TX-903', isEn ? 'Vendor Payout' : 'دفعيات الموردين', '-$420.00', 'VERIFIED ✓'],
            ]
          : [
              ['101', isEn ? 'Sara Ahmed' : 'سارة أحمد', '5', '$1,240.00'],
              ['102', isEn ? 'Omar Hassan' : 'عمر حسن', '3', '$790.00'],
              ['103', isEn ? 'Laila Mansour' : 'ليلى منصور', '2', '$510.00'],
            ];
    const headers =
      slug === 'analytics_cte'
        ? [isEn ? 'Rank' : 'الترتيب', isEn ? 'Segment' : 'الفئة', isEn ? 'Rolling Sum' : 'الإجمالي التراكمي', isEn ? 'Share' : 'النسبة']
        : slug === 'ledger_tx'
          ? [isEn ? 'Tx ID' : 'المعاملة', isEn ? 'Account' : 'الحساب', isEn ? 'Amount' : 'المبلغ', isEn ? 'Status' : 'الحالة']
          : [isEn ? 'Customer ID' : 'رقم العميل', isEn ? 'Customer' : 'العميل', isEn ? 'Orders' : 'الطلبات', isEn ? 'Total Spent' : 'إجمالي الإنفاق'];

    const body = `
      <div class="board">
        <div class="hdr">
          <strong>${escapeHtml(title)}</strong>
          <span class="pill">${isEn ? 'Query Result · 3 rows' : 'نتيجة التنفيذ · 3 صفوف'}</span>
        </div>
        <table>
          <thead><tr>${headers.map((h) => `<th>${escapeHtml(h)}</th>`).join('')}</tr></thead>
          <tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${escapeHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
    `;
    return wrapPreviewShell(title, body, css, '', locale, true);
  }

  // 3. Infra / Config / Docs Visual Status Result (Zero YAML/JSON/Dockerfile code shown)
  if (['yaml', 'json', 'dockerfile', 'hcl', 'doc'].includes(project?.family)) {
    const css = `
      .grid{max-width:740px;margin:0 auto;display:grid;gap:10px}
      .card{padding:14px;border-radius:12px;background:#111827;border:1px solid #1e293b;display:grid;gap:8px}
      .row{display:flex;justify-content:space-between;align-items:center;padding:8px 10px;border-radius:8px;background:#0f172a;font-size:12px}
      .ok{color:#34d399;font-weight:700}
    `;
    const items =
      slug === 'ci_deploy_pack'
        ? [
            [isEn ? 'Stage 1: Build Artifact' : 'المرحلة 1: البناء وتجهيز الحزمة', 'PASSED · 1.4s ✓'],
            [isEn ? 'Stage 2: Automated Tests' : 'المرحلة 2: الاختبارات التلقائية', 'PASSED · 24/24 ✓'],
            [isEn ? 'Stage 3: Hardened Deploy' : 'المرحلة 3: النشر الآمن للإنتاج', 'LIVE · 200 OK ✓'],
          ]
        : slug === 'resilient_cluster'
          ? [
              [isEn ? 'Cluster Replicas' : 'النسخ العاملة (Replicas)', '2 / 2 Ready ✓'],
              [isEn ? 'Readiness & Health Probe' : 'فحص الجاهزية والصحة', 'Healthy (200 OK) ✓'],
              [isEn ? 'Backup & Runbook Audit' : 'مراجعة النسخ الاحتياطي والتشغيل', 'Verified ✓'],
            ]
          : [
              [isEn ? 'Service Runtime' : 'بيئة تشغيل الخدمة', 'Online · Port 3000 ✓'],
              [isEn ? 'Non-Root Security Policy' : 'سياسة الأمان وعزل الصلاحيات', 'Enforced ✓'],
              [isEn ? 'Resource & Health Limits' : 'حدود الذاكرة وفحص الصحة', 'Configured ✓'],
            ];
    const body = `
      <div class="grid">
        <div class="card">
          <strong style="font-size:13.5px">${escapeHtml(title)}</strong>
          ${items.map(([k, v]) => `<div class="row"><span>${escapeHtml(k)}</span><span class="ok" dir="ltr">${escapeHtml(v)}</span></div>`).join('')}
        </div>
      </div>
    `;
    return wrapPreviewShell(title, body, css, '', locale, true);
  }

  // 4. General-Purpose Languages: Rendered Final Application Output (Invoice Report / Live Search / Test Suite Report)
  if (slug === 'search_cache_service') {
    const css = `
      .app{max-width:740px;margin:0 auto;display:grid;gap:10px}
      .bar{display:flex;gap:8px}
      input{flex:1;padding:8px 12px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#f8fafc;font-size:12.5px}
      .meta{font-size:11px;color:#38bdf8;font-weight:700}
      .row{display:flex;justify-content:space-between;padding:9px 12px;border-radius:8px;background:#111827;border:1px solid #1e293b;font-size:12px}
    `;
    const body = `
      <div class="app">
        <div class="bar">
          <input id="q" placeholder="${escapeHtml(isEn ? 'Search catalog (e.g. cache, api, auth)...' : 'ابحث في الفهرس (مثال: بحث، ذاكرة، واجهة)...')}" />
        </div>
        <div class="meta" id="cacheStat"></div>
        <div id="results" style="display:grid;gap:6px"></div>
      </div>
    `;
    const script = `
      const data=[
        {name:${JSON.stringify(isEn ? 'Redis Cache Layer' : 'طبقة الذاكرة المؤقتة')},score:98},
        {name:${JSON.stringify(isEn ? 'Search Index Ranker' : 'محرك ترتيب البحث')},score:94},
        {name:${JSON.stringify(isEn ? 'Auth Token Verifier' : 'التحقق من الجلسات')},score:89}
      ];
      const seen=new Set();
      function update(){
        const val=(document.getElementById('q').value||'').trim().toLowerCase();
        const hit=seen.has(val);seen.add(val);
        document.getElementById('cacheStat').textContent=(hit?${JSON.stringify(isEn ? '⚡ Cache HIT' : '⚡ استجابة من الذاكرة المؤقتة (HIT)')}:${JSON.stringify(isEn ? '● Computed & Cached (MISS)' : '● حساب جديد وحفظ في الذاكرة (MISS)')});
        const list=data.filter(d=>!val||d.name.toLowerCase().includes(val));
        document.getElementById('results').innerHTML=list.map(d=>'<div class="row"><span>'+d.name+'</span><strong>Score: '+d.score+'</strong></div>').join('')||'<div class="row"><span>'+${JSON.stringify(isEn ? 'No matches' : 'لا توجد نتائج مطابقة')}+'</span></div>';
      }
      document.getElementById('q').oninput=update;update();
    `;
    return wrapPreviewShell(title, body, css, script, locale, true);
  }

  if (slug === 'production_cli_app') {
    const css = `
      .box{max-width:740px;margin:0 auto;display:grid;gap:10px}
      .card{padding:14px;border-radius:12px;background:#111827;border:1px solid #1e293b;display:grid;gap:8px}
      .row{display:flex;justify-content:space-between;padding:8px 10px;border-radius:8px;background:#0f172a;font-size:12px}
      .pass{color:#34d399;font-weight:700}
    `;
    const body = `
      <div class="box">
        <div class="card">
          <strong style="font-size:13.5px">${isEn ? 'Production App Execution & Verification Report' : 'تقرير تشغيل النظام الإنتاجي ونتائج الاختبارات'}</strong>
          <div class="row"><span>${isEn ? 'Valid business records processed' : 'معالجة السجلات الصحيحة وحساب النتائج'}</span><span class="pass">PASSED ✓</span></div>
          <div class="row"><span>${isEn ? 'Invalid input & exception guard' : 'صد المدخلات الخاطئة ومعالجة الاستثناءات'}</span><span class="pass">PASSED ✓</span></div>
          <div class="row"><span>${isEn ? 'Edge-case & empty-collection tests' : 'اجتياز اختبارات الحالات الحدية والفارغة'}</span><span class="pass">3 / 3 PASSED ✓</span></div>
        </div>
      </div>
    `;
    return wrapPreviewShell(title, body, css, '', locale, true);
  }

  // Default: task_ledger_engine formatted invoice/ledger report
  const css = `
    .rep{max-width:740px;margin:0 auto;display:grid;gap:10px}
    .sum{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
    .k{padding:10px 12px;border-radius:10px;background:#1e293b;border:1px solid #334155}
    .k span{font-size:11px;color:#94a3b8;display:block}
    .k strong{font-size:15px;color:#f8fafc}
    table{width:100%;border-collapse:collapse;background:#111827;border:1px solid #1e293b;border-radius:10px;overflow:hidden;font-size:12px}
    th,td{padding:8px 12px;border-bottom:1px solid #1e293b;text-align:start}
    th{background:#1e293b;color:#38bdf8}
  `;
  const body = `
    <div class="rep">
      <div class="sum">
        <div class="k"><span>${isEn ? 'Valid Records' : 'الفواتير الصالحة'}</span><strong>4</strong></div>
        <div class="k"><span>${isEn ? 'Filtered Invalid' : 'المستبعدة (غير صالحة)'}</span><strong>1</strong></div>
        <div class="k"><span>${isEn ? 'Total Amount' : 'الإجمالي النهائي'}</span><strong style="color:#34d399">$1,480.00</strong></div>
      </div>
      <table>
        <thead><tr><th>${isEn ? 'Category' : 'الفئة'}</th><th>${isEn ? 'Count' : 'العدد'}</th><th>${isEn ? 'Subtotal' : 'المجموع'}</th></tr></thead>
        <tbody>
          <tr><td>${isEn ? 'Infrastructure' : 'البنية التحتية'}</td><td>2</td><td>$920.00</td></tr>
          <tr><td>${isEn ? 'Software Licenses' : 'تراخيص البرمجيات'}</td><td>2</td><td>$560.00</td></tr>
        </tbody>
      </table>
    </div>
  `;
  return wrapPreviewShell(title, body, css, '', locale, true);
}

export async function buildCapstoneUserPreviewHtml(project, workspaceFiles = {}, locale = 'ar') {
  const isEn = locale === 'en';
  const targetNames = project?.starterFiles || [];
  const projectFiles = {};

  for (const fname of targetNames) {
    if (typeof workspaceFiles[fname] === 'string' && workspaceFiles[fname].trim().length > 0) {
      projectFiles[fname] = workspaceFiles[fname];
    }
  }
  // Include any non-empty supporting files in workspace if target files are empty or imported
  if (Object.keys(projectFiles).length === 0) {
    for (const [fname, content] of Object.entries(workspaceFiles || {})) {
      if (typeof content === 'string' && content.trim().length > 0) {
        projectFiles[fname] = content;
      }
    }
  } else {
    for (const [fname, content] of Object.entries(workspaceFiles || {})) {
      if (projectFiles[fname] === undefined && typeof content === 'string' && content.trim().length > 0) {
        projectFiles[fname] = content;
      }
    }
  }

  const hasUserContent = targetNames.some(
    (fn) => typeof workspaceFiles[fn] === 'string' && workspaceFiles[fn].trim().length > 0
  ) || Object.keys(projectFiles).length > 0;

  if (!hasUserContent) {
    const emptyCss = `.empty{max-width:520px;margin:24px auto;padding:20px;border-radius:12px;background:#111827;border:1px dashed #334155;text-align:center}h3{margin:0 0 6px;font-size:14px;color:#f8fafc}p{margin:0;font-size:12.5px;color:#94a3b8}`;
    const emptyBody = `<div class="empty"><h3>${isEn ? 'No project output yet' : 'لا توجد نتيجة معاينة لمشروعك بعد'}</h3><p>${isEn ? 'Write your code in the Real IDE first, then return here to see your final rendered result.' : 'اكتب مشروعك في المحرر الحقيقي أولاً، وستظهر هنا النتيجة النهائية لمعاينة عملك بدون عرض الأكواد.'}</p></div>`;
    return wrapPreviewShell(project?.title || 'Preview', emptyBody, emptyCss, '', locale, true);
  }

  const entryFile =
    targetNames.find((fn) => /\.(html?|jsx|tsx|vue|svelte)$/i.test(fn) && projectFiles[fn]) ||
    targetNames.find((fn) => projectFiles[fn]) ||
    Object.keys(projectFiles)[0];

  const entryContent = String(projectFiles[entryFile] || '');
  const family = project?.family || 'js';

  // 1. Markup / Style / Frontend frameworks -> Render live UI directly via buildWebPreviewDoc
  if (
    family === 'markup' ||
    family === 'style' ||
    /\.(html?|jsx|tsx|vue|svelte|svg)$/i.test(entryFile)
  ) {
    return buildWebPreviewDoc(projectFiles, entryFile, false, locale);
  }

  // 2. Markdown documents -> Rendered visual document (not raw markdown)
  if (/\.md$/i.test(entryFile) || family === 'doc') {
    const rendered = renderMarkdownToHtml(entryContent);
    const mdCss = `body{max-width:740px;margin:0 auto}h1,h2,h3{color:#0f172a}table{width:100%;border-collapse:collapse}th,td{border:1px solid #cbd5e1;padding:6px 10px}`;
    return wrapPreviewShell(entryFile, `<article>${rendered}</article>`, mdCss, '', locale, false);
  }

  // 3. Infra / JSON / YAML / Dockerfile / HCL -> Rendered validation & structure status (NOT raw code)
  if (['yaml', 'json', 'dockerfile', 'hcl'].includes(family)) {
    let statusBadge = isEn ? 'Valid Configuration ✓' : 'تهيئة سليمة وجاهزة ✓';
    let rows = [];
    if (family === 'json') {
      try {
        const parsed = JSON.parse(entryContent);
        const keys = Array.isArray(parsed) ? [`Array (${parsed.length} items)`] : Object.keys(parsed || {});
        rows = keys.slice(0, 8).map((k) => [
          String(k),
          typeof parsed[k] === 'object' ? JSON.stringify(parsed[k]).slice(0, 60) : String(parsed[k]),
        ]);
      } catch (err) {
        statusBadge = isEn ? `JSON Error: ${err.message}` : `خطأ صياغة JSON: ${err.message}`;
      }
    } else {
      const lines = entryContent
        .split('\n')
        .map((l) => l.trim())
        .filter((l) => l && !l.startsWith('#'));
      rows = lines.slice(0, 8).map((l, idx) => {
        const sep = l.indexOf(':') > 0 ? ':' : l.indexOf('=') > 0 ? '=' : ' ';
        const parts = l.split(sep);
        return [parts[0]?.trim() || `#${idx + 1}`, parts.slice(1).join(sep).trim() || 'Configured'];
      });
    }
    const css = `.card{max-width:700px;margin:0 auto;padding:14px;border-radius:12px;background:#111827;border:1px solid #1e293b;display:grid;gap:8px}.top{display:flex;justify-content:space-between;align-items:center;font-size:12.5px}.badge{padding:2px 9px;border-radius:999px;background:rgba(16,185,129,.18);color:#34d399;font-size:11px;font-weight:700}.row{display:flex;justify-content:space-between;gap:12px;padding:7px 10px;border-radius:8px;background:#0f172a;font-size:12px}`;
    const body = `<div class="card"><div class="top"><strong>${escapeHtml(project?.title || entryFile)}</strong><span class="badge">${escapeHtml(statusBadge)}</span></div>${rows.map(([k, v]) => `<div class="row"><span>${escapeHtml(k)}</span><span dir="ltr" style="color:#38bdf8">${escapeHtml(v)}</span></div>`).join('')}</div>`;
    return wrapPreviewShell(entryFile, body, css, '', locale, true);
  }

  // 4. Executable programming / SQL languages -> Run all project code files & display ONLY execution output (NOT raw code)
  const codeFiles = targetNames.filter((fn) => typeof projectFiles[fn] === 'string' && !/\.md$/i.test(fn) && projectFiles[fn].trim());
  const runTarget = codeFiles[0] || entryFile;
  const runLang = detectLang(runTarget) || project?.langId || 'js';
  const combinedExecCode =
    codeFiles.length > 1 && ['js', 'ts', 'python', 'sql'].includes(runLang)
      ? codeFiles.map((fn) => projectFiles[fn]).join('\n\n')
      : String(projectFiles[runTarget] || entryContent);

  const execRes = await runCode(runLang, combinedExecCode, projectFiles, locale);

  if (execRes && !execRes.err && detectHtmlResponse(execRes.out || '')) {
    return buildWebPreviewDoc(projectFiles, runTarget, false, locale, { execResult: execRes });
  }

  if (execRes?.noRun) {
    const evalRes = gradeCapstoneSubmission(project, projectFiles, locale);
    const css = `
      .card{max-width:740px;margin:0 auto;padding:14px;border-radius:12px;background:#111827;border:1px solid #1e293b;display:grid;gap:10px}
      .top{display:flex;justify-content:space-between;align-items:center;font-size:12.5px}
      .badge{padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;background:${evalRes.passed ? 'rgba(16,185,129,.18)' : 'rgba(56,189,248,.18)'};color:${evalRes.passed ? '#34d399' : '#38bdf8'}}
      .row{display:flex;justify-content:space-between;gap:12px;align-items:center;padding:8px 10px;border-radius:8px;background:#0f172a;font-size:12px}
      .ok{color:#34d399;font-weight:700;white-space:nowrap}
      .pending{color:#fbbf24;font-weight:700;white-space:nowrap}
    `;
    const rowsHtml = (evalRes.requirementResults || [])
      .map(
        (r) =>
          `<div class="row"><span>${escapeHtml(r.label)}</span><span class="${r.passed ? 'ok' : 'pending'}">${escapeHtml(r.passed ? (isEn ? 'Verified ✓' : 'مكتمل ✓') : (isEn ? 'Pending' : 'قيد التنفيذ'))}</span></div>`
      )
      .join('');
    const body = `<div class="card"><div class="top"><strong>${escapeHtml(project?.title || runTarget)}</strong><span class="badge">${escapeHtml(`${evalRes.score}%`)}</span></div>${rowsHtml}</div>`;
    return wrapPreviewShell(project?.title || runTarget, body, css, '', locale, true);
  }

  const isErr = Boolean(execRes?.err);
  const outputText = isErr
    ? String(execRes.err)
    : String(execRes?.out || '').trim() ||
      (isEn ? '(Executed cleanly with no printed output — add print/console.log to see output)' : '(اكتمل التنفيذ بنجاح دون طباعة مخرجات — أضف تعليمة طباعة لعرض النتيجة)');

  const outCss = `
    .card{max-width:740px;margin:0 auto;padding:14px;border-radius:12px;background:#111827;border:1px solid #1e293b;display:grid;gap:10px}
    .top{display:flex;justify-content:space-between;align-items:center;font-size:12.5px}
    .badge{padding:2px 9px;border-radius:999px;font-size:11px;font-weight:700;background:${isErr ? 'rgba(244,63,94,.2)' : 'rgba(16,185,129,.18)'};color:${isErr ? '#fda4af' : '#34d399'}}
    .out{margin:0;padding:12px;border-radius:8px;background:#020617;border:1px solid #1e293b;font-family:ui-monospace,monospace;font-size:12px;line-height:1.6;white-space:pre-wrap;color:${isErr ? '#fca5a5' : '#4ade80'}}
  `;
  const outBody = `<div class="card"><div class="top"><strong>${escapeHtml(isEn ? 'Live Execution Output' : 'النتيجة النهائية لتنفيذ مشروعك')}</strong><span class="badge">${escapeHtml(isErr ? (isEn ? 'Runtime Error' : 'خطأ تشغيل') : (isEn ? 'Executed ✓' : 'تم التشغيل ✓'))}</span></div><pre class="out" dir="ltr">${escapeHtml(outputText)}</pre></div>`;
  return wrapPreviewShell(project?.title || runTarget, outBody, outCss, '', locale, true);
}
