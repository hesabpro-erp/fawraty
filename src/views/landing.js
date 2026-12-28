import { doc, publicNav, publicFooter, esc } from './layout.js';
import { money, num, arShortDate } from '../format.js';

function heroBars(series) {
  const max = Math.max(...series.map((s) => s.total), 1);
  return `<div class="mini-bars">
      ${series
        .map((s) => {
          const h = Math.max(8, Math.round((s.total / max) * 100));
          return `<span style="height:${h}%" title="${esc(arShortDate(s.day))} · ${esc(money(s.total))}"></span>`;
        })
        .join('\n      ')}
    </div>`;
}

const PHOTOS = { '🧾': 'invoice', '📄': 'contract', '⏰': 'calc', '💳': 'payment' };

export function landingPage({ kpis, series, featured }) {
  const body = `${publicNav({ active: 'الرئيسية' })}
<main>
  <section class="hero">
    <div class="hero-inner">
      <div class="hero-copy">
        <h1>فاتورتك في دقيقة<br />وتحصيلك تحت عينك</h1>
        <p>نظام سهل وسريع على الكمبيوتر والموبايل، بالعربي والإنجليزي.</p>
        <div class="hero-actions">
          <a class="btn" href="/login">جرّب دلوقتي</a>
          <a class="btn btn-ghost" href="#invoices">شاهد العرض</a>
        </div>
      </div>
      <div class="hero-card">
        <div class="mini-grid">
          <div class="mini-kpi"><div class="v">${num(kpis.invoices)}</div><div class="l">فاتورة</div></div>
          <div class="mini-kpi"><div class="v">${num(kpis.collected)} ج</div><div class="l">تم تحصيله</div></div>
          <div class="mini-kpi"><div class="v">${num(kpis.due)} ج</div><div class="l">مستحق</div></div>
        </div>
        ${heroBars(series.slice(-12))}
      </div>
    </div>
    <div class="hero-phone">
      <div class="phone-mock">
        <div class="phone-screen">
          <div class="phone-head">Invoices</div>
          <div class="phone-rows">
            ${featured
              .map((f) => `<div class="phone-row"><span>${esc(f.title)}</span><span class="q">${esc(f.note)}</span></div>`)
              .join('\n            ')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <section class="products-strip" id="invoices">
    <div class="strip-inner">
      <div class="strip-cards">
        ${featured
          .map(
            (f) => { const photo = PHOTOS[f.icon]; return `<div class="product-card">
          <div class="product-thumb">${photo ? `<img src="/img/${photo}.jpg" alt="${esc(f.title)}" width="800" height="600" loading="lazy" />` : esc(f.icon)}</div>
          <h4>${esc(f.title)}</h4>
          <span>${esc(f.note)}</span>
        </div>`; }
          )
          .join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section">
    <div class="section-head">
      <h2>من أول عرض السعر لحد التحصيل</h2>
      <p>كل مستنداتك في مكان واحد، وكل عميل تعرف رصيده بالظبط.</p>
    </div>
    <div class="feature-grid">
      <div class="feature"><div class="ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3.6h12v17l-3-1.8-3 1.8-3-1.8-3 1.8z"/><path d="M9 8.4h6M9 12h6M9 15.4h3.6"/></svg></div><h3>فواتير في دقيقة</h3><p>اختار العميل والأصناف، النظام يحسب الضريبة والإجمالي ويطلع الفاتورة مرقمة.</p></div>
      <div class="feature"><div class="ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M7 3.4h7.4L19 8v12.6H7z"/><path d="M14 3.6V8h4.6"/><path d="M9.6 12.4h6M9.6 15.8h4"/></svg></div><h3>عروض أسعار</h3><p>ابعت عرض سعر وحوّله لفاتورة بضغطة، وتابع مين قبل ومين لسه بيراجع.</p></div>
      <div class="feature"><div class="ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12.4" r="8"/><path d="M12 8v4.6l3.2 1.9"/></svg></div><h3>تذكيرات تحصيل</h3><p>الفواتير المتأخرة تظهر لك أول، وتقدر تجدول تذكير للعميل على واتساب أو إيميل.</p></div>
      <div class="feature"><div class="ico"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M4.6 10.4A7.4 7.4 0 0 1 17 6.2l2 2"/><path d="M19.4 13.6A7.4 7.4 0 0 1 7 17.8l-2-2"/><path d="M19 4.4v3.8h-3.8M5 19.6v-3.8h3.8"/></svg></div><h3>فواتير متكررة</h3><p>اشتراكات ودعم شهري تتولد لوحدها في ميعادها بدون ما تفتكر.</p></div>
    </div>
  </section>

  <section class="section" id="quotes" style="padding-top:0">
    <div class="section-head">
      <h2>يشتغل من الكمبيوتر والموبايل</h2>
      <p>لوحة تحكم كاملة للمدير والمحاسب، وتطبيق للموبايل لصاحب النشاط.</p>
    </div>
    <div class="steps">
      <div class="step"><div class="n">1</div><h3>ضيف عملاءك وأصنافك</h3><p>بيانات العميل مرة واحدة، وأسعار خدماتك أو منتجاتك بضريبتها.</p></div>
      <div class="step"><div class="n">2</div><h3>أصدر وسجّل التحصيل</h3><p>فاتورة أو عرض سعر، وسجّل الدفعة لما تتحصل وتعرف المتبقي فورًا.</p></div>
      <div class="step"><div class="n">3</div><h3>تابع المتأخرات</h3><p>تقارير تحصيل ومصروفات، وقائمة بالمستحق على كل عميل.</p></div>
    </div>
  </section>

  <section class="section" id="clients" style="padding-top:0">
    <div class="card" style="padding:26px">
      <div class="card-head">
        <h3 style="font-size:20px">الأداء خلال 14 يوم</h3>
        <span class="muted">إجمالي ${esc(money(series.reduce((a, s) => a + s.total, 0)))}</span>
      </div>
      <div class="chart" style="height:180px">
        ${series
          .map((s) => {
            const max = Math.max(...series.map((x) => x.total), 1);
            const h = Math.max(8, Math.round((s.total / max) * 100));
            return `<div class="col"><div class="val">${esc(num(s.total))}</div><div class="bar" style="height:${h}%"></div><div class="cap">${esc(arShortDate(s.day))}</div></div>`;
          })
          .join('\n        ')}
      </div>
    </div>
  </section>

  <section class="section" id="pricing" style="padding-top:0">
    <div class="section-head">
      <h2>أسعار واضحة بدون مفاجآت</h2>
      <p>ابدأ مجانًا 14 يوم، وبعدها اختار الباقة اللي تناسب حجم شغلك.</p>
    </div>
    <div class="plans">
      <div class="plan">
        <h3>أساسي</h3>
        <div class="price">149 ج<small> / شهريًا</small></div>
        <ul><li>50 فاتورة شهريًا</li><li>عروض أسعار</li><li>تقرير تحصيل</li><li>مستخدم واحد</li></ul>
        <a class="btn btn-outline" href="/login">ابدأ الآن</a>
      </div>
      <div class="plan highlight">
        <h3>متقدم</h3>
        <div class="price">349 ج<small> / شهريًا</small></div>
        <ul><li>فواتير غير محدودة</li><li>فواتير متكررة وتذكيرات</li><li>تطبيق الموبايل</li><li>5 مستخدمين</li></ul>
        <a class="btn" href="/login">ابدأ الآن</a>
      </div>
      <div class="plan">
        <h3>شركات</h3>
        <div class="price">699 ج<small> / شهريًا</small></div>
        <ul><li>كل مميزات المتقدم</li><li>فروع ومستخدمين بلا حد</li><li>ربط مع المحاسب</li><li>دعم أولوية</li></ul>
        <a class="btn btn-outline" href="/login">تواصل معنا</a>
      </div>
    </div>
  </section>

  <section class="section" style="padding-top:0">
    <div class="cta-band">
      <div>
        <h2>جاهز تجرب Fawraty؟</h2>
        <p>ثلاث حسابات تجريبية جاهزة: مدير، محاسب، وصاحب نشاط.</p>
      </div>
      <a class="btn" href="/login">دخول التجربة</a>
    </div>
  </section>
</main>
${publicFooter()}`;

  return doc({
    title: 'Fawraty · فاتورتك في دقيقة وتحصيلك تحت عينك',
    description: 'نظام فواتير وتحصيل عربي: فواتير، عروض أسعار، مدفوعات، تذكيرات، وفواتير متكررة.',
    body,
  });
}
