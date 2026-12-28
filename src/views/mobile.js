import { doc, esc } from './layout.js';
import { money, num, arDateTime } from '../format.js';

function shell({ title, subtitle, body, user }) {
  return doc({
    title: `${title} · Fawraty`,
    description: subtitle,
    body: `<div class="mobile-stage">
  <div class="device">
    <div class="device-screen">
      <header class="m-head">
        <div class="t">Fawraty</div>
        <div class="s">${esc(subtitle)}</div>
      </header>
      <div class="m-body">${body}</div>
      <nav class="m-tabs">
        <a href="/m/owner" class="on" title="الرئيسية">🏠</a>
        <a href="/m/owner?act=new" title="فاتورة">📋</a>
        <a href="/m/owner" title="التنبيهات">🔔</a>
        <a href="/m/owner" title="حسابي">👤</a>
      </nav>
    </div>
  </div>
</div>
<p class="m-note" style="margin-top:14px">${esc(user.name)} · ${esc(user.job_title)} · <a href="/logout" style="color:#0f7a4f">خروج</a></p>`,
  });
}

export function ownerApp({ user, lastInvoice, openQuote, due, clients, items, act = '', flash = '', error = '' }) {
  const note = flash
    ? `<div class="alert alert-ok" style="margin:0">${esc(flash)}</div>`
    : error
      ? `<div class="alert alert-error" style="margin:0">${esc(error)}</div>`
      : '';

  let body = '';
  if (act === 'new') {
    body = `${note}
      <form class="m-form" method="post" action="/m/owner/new">
        <div><label>العميل</label>
          <select name="client_id" required>${clients.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
        <div><label>الصنف</label>
          <select name="item_id" id="it" required>${items.map((i) => `<option value="${i.id}" data-price="${i.price}">${esc(i.name)}</option>`).join('')}</select></div>
        <div><label>الكمية</label><input id="q" type="number" name="qty" min="1" value="1" required /></div>
        <div class="m-total"><span>الإجمالي (شامل الضريبة)</span><span id="tot">—</span></div>
        <button class="m-btn" type="submit">إصدار الفاتورة</button>
        <a class="m-note" href="/m/owner">إلغاء</a>
      </form>
      <script>
        (function () {
          var it = document.getElementById('it'), q = document.getElementById('q'), t = document.getElementById('tot');
          function upd() {
            var price = Number(it.options[it.selectedIndex].dataset.price || 0);
            var qty = Number(q.value || 0);
            t.textContent = new Intl.NumberFormat('en-US').format(Math.round(price * qty * 1.14)) + ' ج';
          }
          it.addEventListener('change', upd); q.addEventListener('input', upd); upd();
        })();
      </script>`;
  } else {
    body = `${note}
      <a class="m-row" href="/m/owner?act=new"><span>${esc(lastInvoice ? `فاتورة ${lastInvoice.number} ${lastInvoice.status}` : 'لا توجد فواتير')}</span><span>🧾</span></a>
      <a class="m-row" href="/m/owner?act=new"><span>${esc(openQuote ? `عرض سعر ${openQuote.number}` : 'عرض سعر جديد')}</span><span>📄</span></a>
      <div class="m-row"><span>مستحق ${esc(money(due))}</span><span>⏰</span></div>
      <a class="m-row" href="/m/owner?act=new"><span>إرسال للعميل</span><span>📤</span></a>
      <a class="m-btn" href="/m/owner?act=new">إصدار فاتورة</a>
      <div class="m-row plain" style="background:#fff;border:1px solid #e3e9f1">
        <div style="font-size:12.5px;color:#6b7a90">آخر فاتورة</div>
        <div style="font-weight:700">${esc(lastInvoice ? `${lastInvoice.number} · ${money(lastInvoice.total)}` : '—')}</div>
        <div style="font-size:12px;color:#6b7a90">${esc(lastInvoice ? arDateTime(lastInvoice.issue_date) : '')}</div>
      </div>`;
  }

  return shell({ title: 'تطبيق صاحب النشاط', subtitle: 'صاحب النشاط · عربي | EN', body, user });
}
