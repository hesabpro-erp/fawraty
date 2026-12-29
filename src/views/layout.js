import { currentLang } from '../format.js';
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

// One logo lockup, used in the public header, the footer, the sidebar and the login card.
export function logo({ size = 'md', invert = false } = {}) {
  return `<span class="logo logo-${size}${invert ? ' logo-invert' : ''}">
    <span class="logo-mark" aria-hidden="true">
      <svg viewBox="0 0 32 32" role="img" aria-hidden="true">
        <rect x="1" y="1" width="30" height="30" rx="9" fill="#0f7a4f" />
        <path d="M11 8.6h10v3.2h-6.4v3.4h5.6v3.2h-5.6v5.4H11z" fill="#ffffff" />
        <path d="M21.6 20.4l2.2 2.2 3-3.4" stroke="#bbf7d0" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      </svg>
    </span>
    <span class="logo-word">Fawraty<small>INVOICING</small></span>
  </span>`;
}

export function personIcon() {
  return `<svg class="person" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8.4" r="3.4"/><path d="M5 19.4c1.2-3.4 3.7-5 7-5s5.8 1.6 7 5"/></svg>`;
}

// One target, not a pair: the link names the language you are not reading.
export function langSwitch({ compact = false } = {}) {
  const en = currentLang() === 'en';
  return `<span class="lang-switch${compact ? ' lang-switch-sm' : ''}">${globeIcon()}
    <a href="${en ? '/lang/ar' : '/lang/en'}">${en ? 'عربي' : 'EN'}</a>
  </span>`;
}

export function publicNav({ active = '' } = {}) {
  const links = [
    ['/', 'الرئيسية'],
    ['/#invoices', 'الفواتير'],
    ['/#quotes', 'العروض'],
    ['/#clients', 'العملاء'],
  ];
  return `<header class="nav">
  <div class="nav-inner">
    <a class="brand" href="/" aria-label="Fawraty">${logo({ size: 'md' })}</a>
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
      ${langSwitch()}
      <a class="btn" href="/login">دخول النظام</a>
    </div>
  </div>
</header>`;
}

export function publicFooter() {
  return `<footer class="footer">
  <div class="footer-inner">
    <div>
      <div style="margin:0 0 10px">${logo({ size: 'sm' })}</div>
      <p style="color:#6b7a90;font-size:13.5px;max-width:280px">نظام فواتير وتحصيل للمكاتب والشركات الصغيرة. أصدر فاتورة، أرسل عرض سعر، وتابع اللي ليك عند العملاء.</p>
    </div>
    <div><h4>المنتج</h4><ul><li><a href="/#invoices">الفواتير</a></li><li><a href="/#quotes">العروض</a></li><li><a href="/login">تسجيل الدخول</a></li></ul></div>
    <div><h4>الشركة</h4><ul><li>${esc(getSetting('company_name', ''))}</li><li>${esc(getSetting('address', ''))}</li><li><bdi dir="ltr">${esc(getSetting('phone', ''))}</bdi></li></ul></div>
    <div><h4>الدعم</h4><ul><li>دليل الاستخدام</li><li>الأسئلة الشائعة</li><li>سياسة الخصوصية</li></ul></div>
  </div>
  <div class="note"><bdi dir="ltr">© 2026 Fawraty</bdi></div>
</footer>`;
}

// path suffix, label, who sees it: 'all' = admin and staff, 'admin' = admin only.
const NAV = [
  ['', 'الرئيسية', 'all'],
  ['/clients', 'العملاء', 'all'],
  ['/items', 'الأصناف', 'admin'],
  ['/quotes', 'العروض', 'all'],
  ['/invoices', 'الفواتير', 'all'],
  ['/payments', 'المدفوعات', 'all'],
  ['/recurring', 'الفواتير المتكررة', 'admin'],
  ['/expenses', 'المصروفات', 'admin'],
  ['/reminders', 'التذكيرات', 'admin'],
  ['/reports', 'التقارير', 'admin'],
  ['/admin', 'المستخدمون والصلاحيات', 'admin'],
  ['/settings', 'الإعدادات', 'admin'],
];

export function staffBase(user) {
  return user && user.role === 'admin' ? '/app' : '/app/staff';
}

export function adminShell({ user, title, active, content, flash = '', error = '' }) {
  const base = staffBase(user);
  const activeHref = active ? active.replace(/^\/app/, base) : '';
  const nav = NAV.filter(([, , scope]) => scope === 'all' || user.role === 'admin').map(([suffix, label]) => [base + suffix, label]);
  const shell = `<div class="shell">
  <aside class="sidebar">
    <div class="side-brand">${logo({ size: 'sm', invert: true })}</div>
    <nav class="side-nav">
      ${nav.map(([href, label]) => `<a href="${href}"${href === activeHref ? ' class="active"' : ''}>${label}</a>`).join('\n      ')}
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
      ${langSwitch({ compact: true })}
      <button class="icon-btn" type="button" title="التنبيهات"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.4 5.4 2 6H4.5c.6-.6 2-2 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg><span class="dot">3</span></button>
      <span class="user-chip"><span class="avatar">${personIcon()}</span>${esc(user.name)}</span>
    </header>
    <div class="content">
      ${flash ? `<div class="alert alert-ok">${esc(flash)}</div>` : ''}
      ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
      ${content}
    </div>
  </div>
</div>`;
  const guarded = `${shell}
<script>
document.addEventListener('submit', function (e) {
  var f = e.target.closest('form[data-confirm]');
  if (f && !confirm(f.getAttribute('data-confirm'))) e.preventDefault();
});
</script>`;
  return doc({ title: `${title} · Fawraty`, description: title, body: guarded });
}
