import { adminShell, esc, staffBase } from './layout.js';
import { money, num, arDate, arShortDate, arDateTime, chartDate, currencyLabel, seedText } from '../format.js';

// A chart carries three labels - first, middle and last from its own series,
// written the way the landing writes a date - plus a legend and a tooltip per bar.
// No number and no caption per bar: that turns a chart into a table.
function chart(series, height = 250, label = 'مبيعات يومية') {
  if (!series.length) return '';
  const max = Math.max(...series.map((s) => s.total), 1);
  const mid = Math.floor((series.length - 1) / 2);
  const axis = [series[0], series[mid], series[series.length - 1]];
  return `<div class="chart" style="height:${height}px">
    ${series
      .map((s) => {
        const tip = `${arShortDate(s.day)} · ${money(s.total)}`;
        const h = s.total === 0 ? 0 : Math.max(6, Math.round((s.total / max) * 100));
        return `<div class="col" title="${esc(tip)}" data-tip="${esc(tip)}"><div class="bar${h ? '' : ' zero'}" style="height:${h}%"></div></div>`;
      })
      .join('')}
  </div>
  <div class="chart-axis">
    ${axis.map((s) => `<span>${esc(arShortDate(s.day))}</span>`).join('')}
  </div>
  <div class="chart-legend"><span class="sw"></span>${esc(label)}</div>`;
}

function kpi(label, value, hint = '', tone = '') {
  return `<div class="kpi"><div class="l">${esc(label)}</div><div class="v">${esc(value)}</div>${hint ? `<div class="hint ${tone}">${esc(hint)}</div>` : ''}</div>`;
}

function statusChip(status) {
  const map = {
    'مدفوعة': '',
    'مرسلة': 'navy',
    'متأخرة': 'red',
    'مسودة': 'grey',
    'مقبول': '',
    'مرفوض': 'red',
    'مجدول': 'amber',
    'أُرسل': 'navy',
  };
  return `<span class="chip ${map[status] ?? 'grey'}">${esc(status)}</span>`;
}

// A list longer than one page gets a pager directly under it. Every link keeps
// the filters the page was opened with and the language, so page 3 of a filtered
// list is still that filter in that language. The current page is clamped into
// range so an out-of-range link never shows an empty list.
function pagerHref(base, params, page) {
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(params || {})) if (v) qs.set(k, String(v));
  if (page > 1) qs.set('page', String(page));
  const s = qs.toString();
  return s ? `${base}?${s}` : base;
}

function pager({ page = 1, pages = 1, base, params = {}, lang = 'ar' }) {
  if (!(pages > 1)) return '';
  const p = Math.min(Math.max(1, page), pages);
  const keep = { ...params, lang };
  const prev = p > 1
    ? `<a class="pg-btn" rel="prev" href="${esc(pagerHref(base, keep, p - 1))}">السابق</a>`
    : '<span class="pg-btn is-off">السابق</span>';
  const next = p < pages
    ? `<a class="pg-btn" rel="next" href="${esc(pagerHref(base, keep, p + 1))}">التالي</a>`
    : '<span class="pg-btn is-off">التالي</span>';
  return `<nav class="pager" aria-label="ترقيم الصفحات">${prev}<span class="pg-pos">صفحة ${p} من ${pages}</span>${next}</nav>`;
}

// "X of Y" for a list header: X is the rows on this page, Y the count query.
function countNote(shown, total) {
  return `<span class="muted" style="font-weight:500;font-size:13px">— ${esc(num(shown))} من ${esc(num(total))}</span>`;
}

export function dashboardPage({ user, kpis, series, activity, overdueList, quotes, flash }) {
  const base = staffBase(user);
  const content = `
  <div class="kpi-grid">
    ${kpi('الفواتير', num(kpis.invoices), 'إجمالي الفواتير')}
    ${kpi('تم تحصيله', money(kpis.collected), 'إجمالي المحصّل', 'up')}
    ${kpi('مستحق', money(kpis.due), 'مستحق على الفواتير', 'down')}
  </div>

  <div class="card">
    <div class="card-head"><h3>الأداء خلال 14 يوم</h3><span class="muted">إجمالي ${esc(money(series.reduce((a, s) => a + s.total, 0)))}</span></div>
    ${chart(series)}
  </div>

  <div class="grid-2">
    <div class="card">
      <div class="card-head"><h3>آخر النشاط</h3><a class="muted" href="${base}/invoices">كل الفواتير</a></div>
      ${activity
        .map(
          (a) => `<div class="activity-row">
            <div class="name"><span class="cell-icon"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.6h12v17l-3-1.8-3 1.8-3-1.8-3 1.8z"/><path d="M9 8.4h6M9 12h6M9 15.4h3.6"/></svg></span>${esc(a.title)}</div>
            <div class="qty">${esc(money(a.amount))}</div>
            <div>${statusChip(a.status)}</div>
          </div>`
        )
        .join('\n      ')}
    </div>
    <div class="card">
      <div class="card-head"><h3>فواتير متأخرة</h3><a class="muted" href="${user.role === 'admin' ? '/app/reminders' : `${base}/invoices?status=${encodeURIComponent('متأخرة')}`}">${num(kpis.overdue)} · تذكيرات</a></div>
      ${overdueList.length
        ? overdueList
            .map(
              (i) => `<div class="activity-row">
            <div class="name"><span class="cell-icon"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12.4" r="8"/><path d="M12 8v4.6l3.2 1.9"/></svg></span>${esc(i.number)}</div>
            <div class="qty">${esc(money(i.total - i.paid))}</div>
            <div><span class="chip red">متأخرة</span></div>
          </div>`
            )
            .join('')
        : '<p class="cell-muted">لا توجد فواتير متأخرة.</p>'}
      <div class="card-head" style="margin-top:14px"><h3>عروض أسعار مرسلة</h3><a class="muted" href="${base}/quotes">الكل</a></div>
      ${quotes
        .slice(0, 3)
        .map(
          (q) => `<div class="activity-row"><div class="name"><span class="cell-icon"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.4h7.4L19 8v12.6H7z"/><path d="M14 3.6V8h4.6"/><path d="M9.6 12.4h6M9.6 15.8h4"/></svg></span>${esc(q.number)} · ${esc(q.client)}</div>
          <div class="qty">${esc(money(q.total))}</div><div>${statusChip(q.status)}</div></div>`
        )
        .join('')}
    </div>
  </div>`;

  return adminShell({ user, title: 'لوحة التحكم', active: '/app', content, flash });
}

export function clientsPage({ user, clients, flash, error = '', form = {}, total = clients.length, sums = null, page = 1, pages = 1, lang = 'ar', base = '/app/clients' }) {
  const billed = sums ? sums.billed : clients.reduce((a, c) => a + c.billed, 0);
  const open = sums ? sums.open : clients.reduce((a, c) => a + c.open, 0);
  const content = `
  <div class="kpi-grid four">
    ${kpi('العملاء', num(total), 'مسجلين')}
    ${kpi('إجمالي المفوتر', money(billed), 'كل الفواتير')}
    ${kpi('مستحق على العملاء', money(open), 'غير محصّل', 'down')}
    ${kpi('متوسط الفاتورة للعميل', money(billed / (total || 1)), 'تقديري')}
  </div>
  <div class="card">
    <div class="card-head"><h3>العملاء ${countNote(clients.length, total)}</h3></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>العميل</th><th>مسؤول التواصل</th><th>الهاتف</th><th>المدينة</th><th>الرقم الضريبي</th><th>إجمالي المفوتر</th><th>المستحق</th><th></th></tr></thead>
        <tbody>
          ${clients
            .map(
              (c) => `<tr><td class="cell-strong">${esc(c.name)}</td><td>${esc(c.contact)}</td>
              <td class="cell-muted" dir="ltr">${esc(c.phone)}</td><td class="cell-muted">${esc(c.city)}</td>
              <td class="cell-muted" dir="ltr">${esc(c.tax_no || '—')}</td>
              <td class="cell-money">${esc(money(c.billed))}</td>
              <td class="cell-money ${c.open > 0 ? 'cell-strong' : 'cell-muted'}">${esc(money(c.open))}</td>
              <td><form method="post" action="${base}" class="inline-form" data-confirm="حذف العميل؟"><input type="hidden" name="action" value="delete" /><input type="hidden" name="id" value="${c.id}" /><button class="btn btn-sm btn-outline" type="submit">حذف</button></form></td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    ${pager({ page, pages, base, lang })}
  </div>
  <div class="card add-card">
    <div class="card-head"><h3>إضافة عميل جديد</h3></div>
    <form method="post" action="${base}" class="form-grid">
      <input type="hidden" name="action" value="create" />
      <div class="field"><label>اسم العميل</label><input name="name" required value="${esc(form.name || '')}" /></div>
      <div class="field"><label>مسؤول التواصل</label><input name="contact" required value="${esc(form.contact || '')}" /></div>
      <div class="field"><label>الهاتف</label><input name="phone" dir="ltr" required value="${esc(form.phone || '')}" /></div>
      <div class="field"><label>المدينة</label><input name="city" required value="${esc(form.city || '')}" /></div>
      <div class="field"><label>الرقم الضريبي</label><input name="tax_no" dir="ltr" value="${esc(form.tax_no || '')}" /></div>
      <div class="form-actions"><button class="btn" type="submit">إضافة العميل</button></div>
    </form>
  </div>`;
  return adminShell({ user, title: 'العملاء', active: '/app/clients', content, flash, error });
}

export function itemsPage({ user, items, flash, error = '', form = {} }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('الأصناف', num(items.length), 'خدمات ومنتجات')}
    ${kpi('إجمالي المفوتر', money(items.reduce((a, i) => a + i.billed, 0)), 'من الفواتير')}
    ${kpi('أعلى صنف', items[0] ? items[0].name : '—', items[0] ? money(items[0].billed) : '')}
    ${kpi('نسبة الضريبة', '14%', 'على كل الأصناف')}
  </div>
  <div class="card">
    <div class="card-head"><h3>الأصناف والخدمات</h3><span class="muted">${esc(num(items.length))} من الأصناف</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الصنف</th><th>النوع</th><th>الوحدة</th><th>السعر</th><th>الضريبة</th><th>الكمية المفوترة</th><th>الإجمالي</th><th></th></tr></thead>
        <tbody>
          ${items
            .map(
              (i) => `<tr><td class="cell-strong">${esc(i.name)}</td><td><span class="chip navy">${esc(i.kind)}</span></td>
              <td class="cell-muted">${esc(i.unit)}</td><td class="cell-money">${esc(money(i.price))}</td>
              <td class="cell-muted">${esc(num(i.tax_rate))}%</td><td>${esc(num(i.qty))}</td>
              <td class="cell-strong cell-money">${esc(money(i.billed))}</td>
              <td><form method="post" action="/app/items" class="inline-form" data-confirm="حذف الصنف؟"><input type="hidden" name="action" value="delete" /><input type="hidden" name="id" value="${i.id}" /><button class="btn btn-sm btn-outline" type="submit">حذف</button></form></td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </div>
  <div class="card add-card">
    <div class="card-head"><h3>إضافة صنف جديد</h3></div>
    <form method="post" action="/app/items" class="form-grid">
      <input type="hidden" name="action" value="create" />
      <div class="field"><label>اسم الصنف</label><input name="name" required value="${esc(form.name || '')}" /></div>
      <div class="field"><label>النوع</label><select name="kind"><option>خدمة</option><option>منتج</option><option>اشتراك</option></select></div>
      <div class="field"><label>الوحدة</label><input name="unit" required value="${esc(form.unit || '')}" /></div>
      <div class="field"><label>السعر</label><input name="price" type="number" step="0.01" min="0" required value="${esc(form.price || '')}" /></div>
      <div class="field"><label>نسبة الضريبة %</label><input name="tax_rate" type="number" step="0.1" min="0" value="${esc(form.tax_rate || 14)}" /></div>
      <div class="form-actions"><button class="btn" type="submit">إضافة الصنف</button></div>
    </form>
  </div>`;
  return adminShell({ user, title: 'الأصناف', active: '/app/items', content, flash, error });
}

export function quotesPage({ user, quotes, flash }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('عروض الأسعار', num(quotes.length), 'خلال الفترة')}
    ${kpi('قيمة العروض', money(quotes.reduce((a, q) => a + q.total, 0)), 'إجمالي')}
    ${kpi('مقبولة', num(quotes.filter((q) => q.status === 'مقبول').length), 'تم تحويلها', 'up')}
    ${kpi('مرسلة', num(quotes.filter((q) => q.status === 'مرسل').length), 'بانتظار الرد', 'down')}
  </div>
  <div class="card">
    <div class="card-head"><h3>عروض الأسعار</h3><span class="muted">آخر ${esc(num(quotes.length))} عرض</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>رقم العرض</th><th>العميل</th><th>التاريخ</th><th>صالح حتى</th><th>الإجمالي</th><th>الحالة</th></tr></thead>
        <tbody>
          ${quotes
            .map(
              (q) => `<tr><td class="cell-strong">${esc(q.number)}</td><td>${esc(q.client)}</td>
              <td class="cell-muted">${esc(arDate(q.created_at))}</td><td class="cell-muted">${esc(arDate(q.valid_until))}</td>
              <td class="cell-strong">${esc(money(q.total))}</td><td>${statusChip(q.status)}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'عروض الأسعار', active: '/app/quotes', content, flash });
}

export function invoicesPage({ user, invoices, totals, clients, items, flash, error, status = '', base = '/app/invoices', total = 0, page = 1, pages = 1, lang = 'ar' }) {
  const filters = ['', 'مدفوعة', 'مرسلة', 'متأخرة', 'مسودة'];
  const shown = invoices.length;
  const content = `
  <div class="kpi-grid four">
    ${kpi('الفواتير', num(totals.n), 'إجمالي')}
    ${kpi('قيمة الفواتير', money(totals.total), 'قبل التحصيل')}
    ${kpi('المحصّل', money(totals.paid), 'دخل فعلي', 'up')}
    ${kpi('المستحق', money(totals.due), 'آجل', 'down')}
  </div>

  <div class="card">
    <div class="card-head"><h3>فاتورة جديدة</h3><span class="muted">تُسجَّل كمسودة أو مرسلة</span></div>
    <form method="post" action="${base}/new">
      <div class="form-row invoice-row">
        <div class="field"><label>العميل</label>
          <select name="client_id" required>${clients.map((c) => `<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></div>
        <div class="field"><label>الصنف</label>
          <select name="item_id" required>${items.map((i) => `<option value="${i.id}">${esc(i.name)} — ${esc(money(i.price))}</option>`).join('')}</select></div>
        <div class="field"><label>الكمية</label><input type="number" name="qty" min="1" value="1" required /></div>
      </div>
      <div class="form-row two" style="margin-top:12px">
        <div class="field"><label>الحالة</label>
          <select name="status"><option value="مرسلة">مرسلة</option><option value="مدفوعة">مدفوعة</option><option value="مسودة">مسودة</option></select></div>
        <div class="field" style="display:flex;align-items:flex-end"><button class="btn btn-block" type="submit">إصدار الفاتورة</button></div>
      </div>
    </form>
  </div>

  <div class="card">
    <div class="card-head">
      <h3>الفواتير ${countNote(shown, total)}</h3>
      <div class="filters">
        ${filters.map((f) => `<a class="${f === status ? 'on' : ''}" href="${base}${f ? `?status=${encodeURIComponent(f)}` : ''}">${esc(f || 'الكل')}</a>`).join('')}
      </div>
    </div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>رقم الفاتورة</th><th>العميل</th><th>تاريخ الإصدار</th><th>الاستحقاق</th><th>الإجمالي</th><th>المدفوع</th><th>المتبقي</th><th>الحالة</th></tr></thead>
        <tbody>
          ${invoices
            .map(
              (i) => `<tr><td class="cell-strong">${esc(i.number)}</td><td>${esc(i.client)}</td>
              <td class="cell-muted">${esc(arDate(i.issue_date))}</td><td class="cell-muted">${esc(arDate(i.due_date))}</td>
              <td class="cell-strong">${esc(money(i.total))}</td><td>${esc(money(i.paid))}</td>
              <td class="${i.total - i.paid > 0 ? 'cell-strong' : 'cell-muted'}">${esc(money(i.total - i.paid))}</td>
              <td>${statusChip(i.status)}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    ${pager({ page, pages, base, params: { status }, lang })}
  </div>`;
  return adminShell({ user, title: 'الفواتير', active: '/app/invoices', content, flash, error });
}

export function paymentsPage({ user, payments, kpis, flash, total = payments.length, stats = null, page = 1, pages = 1, lang = 'ar', base = '/app/payments' }) {
  const sum = stats ? stats.total : payments.reduce((a, p) => a + p.amount, 0);
  const content = `
  <div class="kpi-grid four">
    ${kpi('عدد الدفعات', num(total), 'مسجلة')}
    ${kpi('إجمالي المحصّل', money(kpis.collected), 'من الفواتير', 'up')}
    ${kpi('المستحق', money(kpis.due), 'لم يُحصّل بعد', 'down')}
    ${kpi('متوسط الدفعة', money(sum / (total || 1)), 'لكل دفعة')}
  </div>
  <div class="card">
    <div class="card-head"><h3>سجل المدفوعات ${countNote(payments.length, total)}</h3></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>المرجع</th><th>العميل</th><th>الفاتورة</th><th>طريقة الدفع</th><th>التاريخ</th><th>المبلغ</th></tr></thead>
        <tbody>
          ${payments
            .map(
              (p) => `<tr><td class="cell-strong">${esc(p.reference)}</td><td>${esc(p.client)}</td>
              <td class="cell-muted">${esc(p.number || '—')}</td><td><span class="chip navy">${esc(p.method)}</span></td>
              <td class="cell-muted">${esc(arDate(p.created_at))}</td><td class="cell-strong" style="color:#0f7a4f">${esc(money(p.amount))}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    ${pager({ page, pages, base, lang })}
  </div>`;
  return adminShell({ user, title: 'المدفوعات', active: '/app/payments', content, flash });
}

export function recurringPage({ user, rows, flash }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('فواتير متكررة', num(rows.length), 'نشطة')}
    ${kpi('إجمالي شهري', money(rows.filter((r) => r.cycle === 'شهري').reduce((a, r) => a + r.amount, 0)), 'اشتراكات')}
    ${kpi('أقرب استحقاق', rows[0] ? arDate(rows[0].next_run) : '—', rows[0] ? rows[0].title : '')}
    ${kpi('قيمة العقود', money(rows.reduce((a, r) => a + r.amount, 0)), 'لكل دورة')}
  </div>
  <div class="card">
    <div class="card-head"><h3>الفواتير المتكررة</h3><span class="muted">تتولد تلقائيًا في ميعادها</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الوصف</th><th>العميل</th><th>الدورة</th><th>القيمة</th><th>التشغيل القادم</th><th>الحالة</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (r) => `<tr><td class="cell-strong">${esc(r.title)}</td><td>${esc(r.client)}</td>
              <td><span class="chip navy">${esc(r.cycle)}</span></td><td>${esc(money(r.amount))}</td>
              <td class="cell-muted">${esc(arDate(r.next_run))}</td>
              <td>${r.active ? '<span class="chip">نشط</span>' : '<span class="chip grey">موقوف</span>'}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'الفواتير المتكررة', active: '/app/recurring', content, flash });
}

export function expensesPage({ user, rows, flash, kpis }) {
  const total = rows.reduce((a, r) => a + r.amount, 0);
  const content = `
  <div class="kpi-grid four">
    ${kpi('المصروفات', money(total), 'خلال الفترة', 'down')}
    ${kpi('عدد البنود', num(rows.length), 'مسجلة')}
    ${kpi('أعلى بند', rows.length ? rows.slice().sort((a, b) => b.amount - a.amount)[0].title : '—', rows.length ? money(rows.slice().sort((a, b) => b.amount - a.amount)[0].amount) : '')}
    ${kpi('صافي الفترة', money(kpis.collected - total), 'محصّل − مصروفات', kpis.collected - total >= 0 ? 'up' : 'down')}
  </div>
  <div class="card">
    <div class="card-head"><h3>المصروفات</h3><span class="muted">${esc(num(rows.length))} بند</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>البند</th><th>التصنيف</th><th>التاريخ</th><th>المبلغ</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (r) => `<tr><td class="cell-strong">${esc(r.title)}</td><td><span class="chip navy">${esc(r.category)}</span></td>
              <td class="cell-muted">${esc(arDate(r.created_at))}</td><td class="cell-strong" style="color:#b91c1c">${esc(money(r.amount))}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'المصروفات', active: '/app/expenses', content, flash });
}

export function remindersPage({ user, rows, flash }) {
  const content = `
  <div class="kpi-grid four">
    ${kpi('تذكيرات', num(rows.length), 'مسجلة')}
    ${kpi('مجدولة', num(rows.filter((r) => r.status === 'مجدول').length), 'لم تُرسل بعد')}
    ${kpi('أُرسلت', num(rows.filter((r) => r.status === 'أُرسل').length), 'تم التنبيه', 'up')}
    ${kpi('قنوات', '2', 'واتساب وبريد')}
  </div>
  <div class="card">
    <div class="card-head"><h3>تذكيرات التحصيل</h3><span class="muted">مرتبطة بالفواتير المتأخرة</span></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>الفاتورة</th><th>العميل</th><th>القناة</th><th>الرسالة</th><th>موعد الإرسال</th><th>الحالة</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (r) => `<tr><td class="cell-strong">${esc(r.number || '—')}</td><td>${esc(r.client || '—')}</td>
              <td><span class="chip navy">${esc(r.channel)}</span></td><td class="cell-muted">${esc(r.message)}</td>
              <td class="cell-muted">${esc(arDate(r.send_at))}</td><td>${statusChip(r.status)}</td></tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </div>`;
  return adminShell({ user, title: 'التذكيرات', active: '/app/reminders', content, flash });
}

export function reportsPage({ user, series, months, topClients, statuses, kpis }) {
  const content = `
  <div class="kpi-grid five">
    ${kpi('قيمة الفواتير', money(kpis.total), `${num(kpis.invoices)} فاتورة`)}
    ${kpi('المحصّل', money(kpis.collected), 'إجمالي المحصّل', 'up')}
    ${kpi('معدل التحصيل', Math.round((kpis.collected / (kpis.total || 1)) * 100) + '%', 'من قيمة الفواتير', 'up')}
    ${kpi('المستحق', money(kpis.due), 'على العملاء', 'down')}
    ${kpi('المصروفات', money(kpis.expenses), 'خلال الفترة', 'down')}
  </div>
  <div class="card">
    <div class="card-head"><h3>الفواتير اليومية</h3><span class="muted">آخر 14 يوم</span></div>
    ${chart(series, 280)}
  </div>
  <div class="grid-2">
    <div class="card">
      <div class="card-head"><h3>أعلى العملاء</h3></div>
      <div class="table-wrap">
        <table class="data">
          <thead><tr><th>العميل</th><th>الفواتير</th><th>المفوتر</th></tr></thead>
          <tbody>
            ${topClients
              .map(
                (c) => `<tr><td class="cell-strong">${esc(c.name)}</td><td>${esc(num(c.invoices))}</td>
                <td>${esc(money(c.billed))}</td></tr>`
              )
              .join('')}
          </tbody>
        </table>
      </div>
    </div>
    <div class="card">
      <div class="card-head"><h3>حسب الحالة</h3></div>
      ${statuses
        .map((s) => {
          const maxN = Math.max(...statuses.map((x) => x.n), 1);
          return `<div style="margin-bottom:14px">
            <div class="stat-line" style="border:0;padding-bottom:6px"><span>${esc(s.status)} · ${esc(num(s.n))} فاتورة</span><b>${esc(money(s.total))}</b></div>
            <div class="progress"><i style="width:${Math.round((s.n / maxN) * 100)}%"></i></div>
          </div>`;
        })
        .join('')}
      <div class="card-head" style="margin-top:16px"><h3>آخر 6 شهور</h3></div>
      ${months
        .map(
          (m) => `<div class="stat-line"><span>${esc(m.month)} · ${esc(num(m.n))} فاتورة</span><b>${esc(money(m.total))}</b></div>`
        )
        .join('')}
    </div>
  </div>`;
  return adminShell({ user, title: 'التقارير', active: '/app/reports', content });
}

export function settingsPage({ user, settings, users = [], nextInvoice = '', flash }) {
  const content = `
  <div class="grid-2">
    <div class="card">
      <div class="card-head"><h3>بيانات النشاط</h3></div>
      <form method="post" action="/app/settings">
        <div class="field"><label>اسم النشاط</label><input name="company_name" value="${esc(seedText(settings.company_name))}" required /></div>
        <div class="form-row two">
          <div class="field"><label>الهاتف</label><input name="phone" value="${esc(settings.phone)}" dir="ltr" /></div>
          <div class="field"><label>الرقم الضريبي</label><input name="tax_no" value="${esc(settings.tax_no)}" dir="ltr" /></div>
        </div>
        <div class="field"><label>العنوان</label><input name="address" value="${esc(seedText(settings.address))}" /></div>
        <div class="form-row two">
          <div class="field"><label>العملة</label><input name="currency" value="${esc(currencyLabel(settings.currency))}" /></div>
          <div class="field"><label>نسبة الضريبة %</label><input name="tax_rate" type="number" min="0" max="100" value="${esc(settings.tax_rate)}" /></div>
        </div>
        <button class="btn" type="submit" style="margin-top:6px">حفظ الإعدادات</button>
      </form>
    </div>
    <div class="card">
      <div class="card-head"><h3>المستخدمون والصلاحيات</h3></div>
      ${users
        .map(
          (u) => `<div class="stat-line"><span>${esc(u.name)}</span><b><span class="chip${u.role === 'admin' ? '' : ' navy'}">${esc(
            u.role === 'admin' ? 'مدير' : u.role === 'staff' ? 'محاسب' : 'صاحب نشاط'
          )}</span></b></div>`
        )
        .join('')}
      <p class="cell-muted" style="margin-top:8px;font-size:13px">الصلاحيات تتغير من شاشة المستخدمين والصلاحيات.</p>
      <div class="card-head" style="margin-top:18px"><h3>معلومات النظام</h3></div>
      <div class="stat-line"><span>الإصدار</span><b>1.0.0</b></div>
      <div class="stat-line"><span>اللغة الافتراضية</span><b>العربية (RTL)</b></div>
      <div class="stat-line"><span>رقم الفاتورة التالي</span><b>${esc(nextInvoice)}</b></div>
    </div>
  </div>`;
  return adminShell({ user, title: 'الإعدادات', active: '/app/settings', content, flash });
}


export function usersPage({ user, users, admins, staff, flash = '', error = '', form = {}, total = users.length, page = 1, pages = 1, lang = 'ar' }) {
  const content = `
  <div class="kpi-grid">
    ${kpi('المستخدمون', num(total), 'حسابات مسجلة')}
    ${kpi('المديرون', num(admins), 'صلاحيات كاملة')}
    ${kpi('الموظفون', num(staff), 'بدون صلاحية إدارة')}
  </div>
  <div class="card">
    <div class="card-head"><h3>المستخدمون والصلاحيات ${countNote(users.length, total)}</h3></div>
    <div class="table-wrap">
      <table class="data">
        <thead><tr><th>المستخدم</th><th>الصلاحية</th><th>الوظيفة</th><th>البريد</th><th></th></tr></thead>
        <tbody>
          ${users
            .map(
              (u) => `<tr>
              <td class="cell-strong">${esc(u.name)}${u.id === user.id ? ' <span class="chip navy">حسابك</span>' : ''}</td>
              <td><span class="chip ${u.role === 'admin' ? 'navy' : ''}">${esc(u.role === 'admin' ? 'مدير' : u.role === 'staff' ? 'موظف' : 'تاجر')}</span></td>
              <td class="cell-muted">${esc(u.job_title)}</td>
              <td class="cell-muted" dir="ltr">${esc(u.email)}</td>
              <td>${u.id === user.id ? '<span class="cell-muted">حسابك</span>' : `<form method="post" action="/app/admin" class="inline-form" data-confirm="حذف هذا المستخدم؟"><input type="hidden" name="action" value="delete" /><input type="hidden" name="id" value="${u.id}" /><button class="btn btn-sm btn-outline" type="submit">حذف</button></form>`}</td>
            </tr>`
            )
            .join('')}
        </tbody>
      </table>
    </div>
    ${pager({ page, pages, base: '/app/admin', lang })}
  </div>
  <div class="card add-card">
    <div class="card-head"><h3>إضافة مستخدم جديد</h3></div>
    <form method="post" action="/app/admin" class="form-grid">
      <input type="hidden" name="action" value="create" />
      <div class="field"><label>الاسم</label><input name="name" required value="${esc(form.name || '')}" /></div>
      <div class="field"><label>البريد الإلكتروني</label><input name="email" type="email" dir="ltr" required value="${esc(form.email || '')}" /></div>
      <div class="field"><label>كلمة المرور</label><input name="password" type="password" minlength="8" required /></div>
      <div class="field"><label>الصلاحية</label><select name="role"><option value="admin">مدير</option><option value="staff">موظف</option><option value="merchant">تاجر</option></select></div>
      <div class="field"><label>الوظيفة</label><input name="job_title" required placeholder="مثال: محاسب" value="${esc(form.job_title || '')}" /></div>
      <div class="form-actions"><button class="btn" type="submit">إضافة المستخدم</button></div>
    </form>
  </div>`;
  return adminShell({ user, title: 'المستخدمون والصلاحيات', active: '/app/admin', content, flash, error });
}
