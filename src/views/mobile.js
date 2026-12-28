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
        <a href="/m/owner" class="on" title="الرئيسية"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M3 10.6 12 3.4l9 7.2"/><path d="M5.4 9.4V20.6h13.2V9.4"/></svg></a>
        <a href="/m/owner?act=new" title="فاتورة"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="4" width="14" height="17" rx="2.2"/><path d="M9 3.4h6v3H9z"/><path d="M8.6 11h6.8M8.6 15h4.6"/></svg></a>
        <a href="/m/owner" title="التنبيهات"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 10a5.5 5.5 0 0 1 11 0c0 4 1.4 5.4 2 6H4.5c.6-.6 2-2 2-6Z"/><path d="M10 19a2 2 0 0 0 4 0"/></svg></a>
        <a href="/m/owner" title="حسابي"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8.4" r="3.6"/><path d="M4.8 20.2c1-3.6 3.8-5.4 7.2-5.4s6.2 1.8 7.2 5.4"/></svg></a>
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
      <a class="m-row" href="/m/owner?act=new"><span>${esc(lastInvoice ? `فاتورة ${lastInvoice.number} ${lastInvoice.status}` : 'لا توجد فواتير')}</span><span class="m-ic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.6h12v17l-3-1.8-3 1.8-3-1.8-3 1.8z"/><path d="M9 8.4h6M9 12h6M9 15.4h3.6"/></svg></span></a>
      <a class="m-row" href="/m/owner?act=new"><span>${esc(openQuote ? `عرض سعر ${openQuote.number}` : 'عرض سعر جديد')}</span><span class="m-ic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.4h7.4L19 8v12.6H7z"/><path d="M14 3.6V8h4.6"/><path d="M9.6 12.4h6M9.6 15.8h4"/></svg></span></a>
      <div class="m-row"><span>مستحق ${esc(money(due))}</span><span class="m-ic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12.4" r="8"/><path d="M12 8v4.6l3.2 1.9"/></svg></span></div>
      <a class="m-row" href="/m/owner?act=new"><span>إرسال للعميل</span><span class="m-ic"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.4 11.6 20 4.4l-6.4 15.2-2.4-6z"/><path d="M11.2 13.6 20 4.4"/></svg></span></a>
      <a class="m-btn" href="/m/owner?act=new">إصدار فاتورة</a>
      <div class="m-row plain" style="background:#fff;border:1px solid #e3e9f1">
        <div style="font-size:12.5px;color:#6b7a90">آخر فاتورة</div>
        <div style="font-weight:700">${esc(lastInvoice ? `${lastInvoice.number} · ${money(lastInvoice.total)}` : '—')}</div>
        <div style="font-size:12px;color:#6b7a90">${esc(lastInvoice ? arDateTime(lastInvoice.issue_date) : '')}</div>
      </div>`;
  }

  return shell({ title: 'تطبيق صاحب النشاط', subtitle: 'صاحب النشاط · عربي | EN', body, user });
}
