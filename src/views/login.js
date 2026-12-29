import { doc, esc, globeIcon, langSwitch } from './layout.js';
import { money, num } from '../format.js';

const DEMO = [
  { role: 'مدير', name: 'محمد رجب', email: 'admin@fawraty.app', password: 'admin1234', note: 'لوحة التحكم الكاملة' },
  { role: 'محاسب', name: 'خالد فتحي', email: 'staff@fawraty.app', password: 'staff1234', note: 'فواتير وتحصيل بدون إعدادات' },
  { role: 'صاحب نشاط', name: 'محل السلام', email: 'merchant@fawraty.app', password: 'merchant1234', note: 'تطبيق الموبايل' },
];

export function loginPage({ error = '', kpis, next = '' }) {
  const body = `<div class="auth-wrap">
  <section class="auth-side">
    <div class="brand" style="color:#fff;margin:0;font-size:24px">Fawraty</div>
    <div style="margin-top:10px">${langSwitch()}</div>
    <h2>فاتورتك في دقيقة<br />وتحصيلك تحت عينك</h2>
    <p>نظام سهل وسريع على الكمبيوتر والموبايل، بالعربي والإنجليزي.</p>
    <div class="stats">
      <div><b>${esc(num(kpis.invoices))}</b><span>الفواتير</span></div>
      <div><b>${esc(money(kpis.collected))}</b><span>تم تحصيله</span></div>
      <div><b>${esc(money(kpis.due))}</b><span>مستحق</span></div>
    </div>
    <p style="font-size:13px;opacity:.8">${esc(money(kpis.openQuotesValue))} عروض أسعار مفتوحة</p>
  </section>
  <section class="auth-main">
    <div class="auth-card">
      <h1>تسجيل الدخول</h1>
      <p class="sub">ادخل بحسابك للوصول للوحة التحكم أو تطبيق الموبايل.</p>
      ${error ? `<div class="alert alert-error">${esc(error)}</div>` : ''}
      <form method="post" action="/login">
        ${next ? `<input type="hidden" name="next" value="${esc(next)}" />` : ''}
        <div class="field"><label for="email">البريد الإلكتروني</label>
          <input id="email" name="email" type="email" required autocomplete="username" placeholder="admin@fawraty.app" dir="ltr" /></div>
        <div class="field"><label for="password">كلمة المرور</label>
          <input id="password" name="password" type="password" required autocomplete="current-password" placeholder="••••••••" dir="ltr" /></div>
        <button class="btn btn-block" type="submit">دخول</button>
      </form>
      <div class="demo-accounts">
        <h4>حسابات التجربة — اضغط لتعبئة البيانات</h4>
        ${DEMO.map(
          (d) => `<button class="demo-btn" type="button" data-email="${esc(d.email)}" data-pass="${esc(d.password)}">
          <span><b>${esc(d.role)}</b> · ${esc(d.name)}<br /><span style="font-size:12px;color:#6b7a90">${esc(d.note)}</span></span>
          <small>${esc(d.email)}</small>
        </button>`
        ).join('\n        ')}
      </div>
      <p style="margin-top:14px;font-size:13px;color:#6b7a90;text-align:center"><a href="/" style="color:#0f7a4f">← رجوع للصفحة الرئيسية</a></p>
    </div>
  </section>
</div>
<script>
  document.querySelectorAll('.demo-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      document.getElementById('email').value = btn.dataset.email;
      document.getElementById('password').value = btn.dataset.pass;
      document.getElementById('password').focus();
    });
  });
</script>`;

  return doc({ title: 'تسجيل الدخول · Fawraty', description: 'دخول Fawraty', body });
}
