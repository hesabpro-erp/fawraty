import { getSetting } from '../db.js';

export function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function doc({ title, description = '', body }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}" />
<link rel="preload" href="/fonts/Tajawal-700.woff2" as="font" type="font/woff2" crossorigin />
<link rel="stylesheet" href="/styles.css" />
<link rel="stylesheet" href="/overhaul.css" />
<link rel="stylesheet" href="/guards.css" />
<link rel="icon" href="/favicon.svg" type="image/svg+xml" />
</head>
<body>
${body}
</body>
</html>`;
}

export function globeIcon() {
  return `<svg class="globe" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 2.5 15.4 0 18M12 3c-2.5 2.6-2.5 15.4 0 18"/></svg>`;
}

export function publicNav({ active = '' } = {}) {
  const links = [
    ['/', 'الرئيسية'],
    ['/#invoices', 'الفواتير'],
    ['/#quotes', 'العروض'],
    ['/#clients', 'العملاء'],
    ['/#pricing', 'الأسعار'],
  ];
  return `<header class="nav">
  <div class="nav-inner">
    <a class="brand" href="/">Fawraty</a>
    <nav class="nav-links">
      ${links
        .map(([href, label]) => `<a href="${href}"${active === label ? ' style="color:#0f7a4f;font-weight:700"' : ''}>${label}</a>`)
        .join('\n      ')}
    </nav>
    <details class="nav-toggle">
      <summary aria-label="القائمة">☰</summary>
      <nav class="nav-links-mobile">
        ${links.map(([href, label]) => `<a href="${href}">${label}</a>`).join('')}
      </nav>
    </details>
    <div class="nav-actions">
      <span class="lang-pill">${globeIcon()}<span>عربي | EN</span></span>
      <a class="btn" href="/login">ابدأ مجانًا</a>
    </div>
  </div>
</header>`;
}

export function publicFooter() {
  return `<footer class="footer">
  <div class="footer-inner">
    <div>
      <div class="brand" style="margin:0 0 8px;font-size:20px">Fawraty</div>
      <p style="color:#6b7a90;font-size:13.5px;max-width:280px">نظام فواتير وتحصيل للمكاتب والشركات الصغيرة. أصدر فاتورة، أرسل عرض سعر، وتابع اللي ليك عند العملاء.</p>
    </div>
    <div><h4>المنتج</h4><ul><li><a href="/#invoices">الفواتير</a></li><li><a href="/#quotes">العروض</a></li><li><a href="/#pricing">الأسعار</a></li><li><a href="/login">تسجيل الدخول</a></li></ul></div>
    <div><h4>الشركة</h4><ul><li>${esc(getSetting('company_name', ''))}</li><li>${esc(getSetting('address', ''))}</li><li>${esc(getSetting('phone', ''))}</li></ul></div>
    <div><h4>الدعم</h4><ul><li>دليل الاستخدام</li><li>الأسئلة الشائعة</li><li>سياسة الخصوصية</li></ul></div>
  </div>
  <div class="note">${esc(getSetting('footer_note', 'بيانات تجريبية للعرض.'))} · © 2026 Fawraty</div>
</footer>`;
}

const NAV = [
  ['/app', 'الرئيسية', 'admin'],
  ['/app/clients', 'Clients', 'both'],
  ['/app/items', 'Items', 'both'],
  ['/app/quotes', 'Quotes', 'both'],
  ['/app/invoices', 'Invoices', 'both'],
  ['/app/payments', 'Payments', 'both'],
  ['/app/recurring', 'Recurring', 'both'],
  ['/app/expenses', 'Expenses', 'both'],
  ['/app/reminders', 'Reminders', 'both'],
  ['/app/reports', 'Reports', 'both'],
  ['/app/settings', 'Settings', 'admin'],
];

export function adminShell({ user, title, active, content, flash = '', error = '' }) {
  const nav = NAV.filter(([, , scope]) => scope === 'both' || user.role === 'admin');
  const shell = `<div class="shell">
  <aside class="sidebar">
    <div class="side-brand">Fawraty</div>
    <nav class="side-nav">
      ${nav.map(([href, label]) => `<a href="${href}"${href === active ? ' class="active"' : ''}>${label}</a>`).join('\n      ')}
    </nav>
    <div class="side-foot">
      <div class="who">${esc(user.name)}</div>
      <div>${esc(user.job_title)}</div>
      <form method="post" action="/logout" style="margin-top:8px">
        <button class="btn btn-sm btn-outline" type="submit" style="width:100%">تسجيل الخروج</button>
      </form>
    </div>
  </aside>
  <div class="main">
    <header class="topbar">
      <h1>${esc(title)}</h1>
      <span class="lang-pill">${globeIcon()}<span>عربي | EN</span></span>
      <button class="icon-btn" type="button" title="التنبيهات"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.4 5.4 2 6H4.5c.6-.6 2-2 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg><span class="dot">3</span></button>
      <span class="user-chip"><span class="avatar">${esc(user.name.slice(0, 1))}</span>${esc(user.name)}</span>
    </header>
    <div class="content">
      ${flash ? `<div class="alert alert-ok">${esc(flash)}</div>` : ''}
      ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
      ${content}
    </div>
  </div>
</div>`;
  return doc({ title: `${title} · Fawraty`, description: title, body: shell });
}
