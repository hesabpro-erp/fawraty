import { db, one, run, isSeeded } from './db.js';
import { hashPassword } from './auth.js';

function lcg(seed) {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const USERS = [
  { name: 'محمد رجب', email: 'admin@fawraty.app', password: 'admin1234', role: 'admin', job_title: 'المدير' },
  { name: 'خالد فتحي', email: 'staff@fawraty.app', password: 'staff1234', role: 'staff', job_title: 'محاسب' },
  { name: 'محل السلام', email: 'merchant@fawraty.app', password: 'merchant1234', role: 'merchant', job_title: 'صاحب النشاط' },
];

const CLIENTS = [
  ['شركة النور للاستيراد', 'أ. هشام النور', '01001234567', 'القاهرة', '312-845-996'],
  ['مؤسسة الدلتا', 'أ. سامي عبد الله', '01112345678', 'المنصورة', '318-220-114'],
  ['محل السلام', 'أ. محمد السلام', '01223456789', 'أسيوط', '204-771-552'],
  ['مجموعة البناء الحديث', 'م. كريم فؤاد', '01034567890', 'القاهرة', '455-112-908'],
  ['مناجر الأمل', 'أ. سارة حسن', '01145678901', 'أسيوط', '204-882-661'],
  ['مكتب الفرقان', 'أ. عمر خالد', '01256789012', 'سوهاج', '310-663-447'],
  ['مصنع الرواد', 'م. طارق سعيد', '01067890123', 'الإسكندرية', '512-330-778'],
  ['أسواق المدينة', 'أ. هالة سمير', '01178901234', 'المنيا', '320-445-661'],
  ['مركز الأمل الطبي', 'د. منى عادل', '01289012345', 'أسيوط', '204-553-229'],
  ['شركة تكنو مصر', 'م. أحمد سامي', '01090123456', 'القاهرة', '301-998-223'],
  ['مكتب الإعمار', 'أ. ياسر فتحي', '01101234567', 'قنا', '407-112-336'],
  ['مخبز الصفا', 'أ. إبراهيم علي', '01212345678', 'أسيوط', '204-667-118'],
  ['شركة النيل للتوريدات', 'أ. مصطفى كامل', '01023456789', 'القاهرة', '388-221-449'],
  ['معرض الأناقة', 'أ. دينا رأفت', '01134567890', 'المنيا', '320-889-551'],
  ['مؤسسة الصعيد', 'م. علي بدوي', '01245678901', 'سوهاج', '310-774-226'],
  ['صيدلية الرحمة', 'د. أميرة سامي', '01056789012', 'أسيوط', '204-339-887'],
  ['شركة الأفق للبرمجيات', 'م. زياد مراد', '01167890123', 'القاهرة', '399-110-774'],
  ['مزرعة الوادي', 'أ. حسام الدين', '01278901234', 'الفيوم', '210-556-993'],
];

const ITEMS = [
  ['تصميم هوية بصرية', 'خدمة', 'مشروع', 18000],
  ['تطوير موقع إلكتروني', 'خدمة', 'مشروع', 45000],
  ['إدارة حسابات شهرية', 'خدمة', 'شهر', 6500],
  ['استشارة محاسبية', 'خدمة', 'ساعة', 900],
  ['صيانة سنوية للأنظمة', 'خدمة', 'سنة', 24000],
  ['حملة إعلانية رقمية', 'خدمة', 'حملة', 12500],
  ['تدريب فريق المبيعات', 'خدمة', 'دورة', 8000],
  ['اشتراك نظام الفواتير', 'خدمة', 'شهر', 1200],
  ['تصوير منتجات', 'خدمة', 'جلسة', 3500],
  ['إعداد دراسة جدوى', 'خدمة', 'دراسة', 22000],
  ['تطوير تطبيق موبايل', 'خدمة', 'مشروع', 78000],
  ['دعم فني شهري', 'خدمة', 'شهر', 4200],
];

const EXPENSES = [
  ['إيجار المكتب', 'إيجار', 9500, 3],
  ['رواتب الفريق', 'رواتب', 62000, 5],
  ['فاتورة إنترنت', 'خدمات', 1200, 6],
  ['اشتراك برامج تصميم', 'برامج', 2400, 8],
  ['وقود وتنقلات', 'تشغيل', 1850, 9],
  ['كهرباء ومياه', 'خدمات', 2760, 11],
  ['تسويق على السوشيال', 'تسويق', 5400, 13],
  ['قرطاسية ومطبوعات', 'تشغيل', 940, 15],
  ['صيانة أجهزة', 'تشغيل', 3100, 18],
  ['تأمين طبي', 'تأمين', 8700, 21],
  ['اشتراك سيرفر', 'برامج', 4300, 24],
  ['نثريات', 'أخرى', 1250, 27],
];

const SETTINGS = {
  company_name: 'مكتب الأفق للمحاسبة والاستشارات',
  brand_name: 'Fawraty',
  phone: '088 234 5678',
  address: 'أسيوط - شارع الجمهورية - برج النيل',
  tax_no: '312-845-996',
  currency: 'ج',
  tax_rate: '14',
  invoice_prefix: 'INV',
  footer_note: 'بيانات تجريبية للعرض.',
};

// Split a target sum into n varied amounts (rounded to 10) that add up exactly.
function splitAmounts(total, n, seed) {
  const rand = lcg(seed);
  const weights = [];
  for (let i = 0; i < n; i += 1) weights.push(0.55 + rand());
  const sumW = weights.reduce((a, b) => a + b, 0);
  const amounts = weights.map((w) => Math.max(120, Math.round((total * w) / sumW / 10) * 10));
  const drift = amounts.reduce((a, b) => a + b, 0) - total;
  amounts[amounts.length - 1] -= drift;
  return amounts;
}

function iso(daysAgo, hour = 11) {
  const d = new Date();
  d.setHours(hour, 15, 0, 0);
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
}

export function seed({ force = false } = {}) {
  if (isSeeded() && !force) return { seeded: false };

  db.exec('BEGIN');
  try {
    for (const t of ['invoice_items', 'payments', 'reminders', 'invoices', 'quotes', 'recurring', 'expenses', 'items', 'clients', 'users', 'settings']) {
      db.exec(`DELETE FROM ${t};`);
    }

    const insertUser = db.prepare('INSERT INTO users (id, name, email, password_hash, role, job_title) VALUES (?, ?, ?, ?, ?, ?)');
    USERS.forEach((u, i) => insertUser.run(i + 1, u.name, u.email, hashPassword(u.password), u.role, u.job_title));

    const insertClient = db.prepare('INSERT INTO clients (id, name, contact, phone, city, tax_no, balance) VALUES (?, ?, ?, ?, ?, ?, 0)');
    CLIENTS.forEach((c, i) => insertClient.run(i + 1, ...c));

    const insertItem = db.prepare('INSERT INTO items (id, name, kind, unit, price, tax_rate) VALUES (?, ?, ?, ?, ?, 14)');
    ITEMS.forEach((it, i) => insertItem.run(i + 1, ...it));

    for (const [k, v] of Object.entries(SETTINGS)) {
      db.prepare('INSERT INTO settings (key, value) VALUES (?, ?)').run(k, v);
    }

    const insertInvoice = db.prepare(
      `INSERT INTO invoices (number, client_id, user_id, subtotal, tax, total, paid, status, issue_date, due_date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertLine = db.prepare(
      'INSERT INTO invoice_items (invoice_id, item_id, description, qty, price) VALUES (?, ?, ?, ?, ?)'
    );

    const PAID_TARGET = 186500;
    const DUE_TARGET = 24300;
    const paidAmounts = splitAmounts(PAID_TARGET, 300, 9917);
    const dueAmounts = splitAmounts(DUE_TARGET, 12, 4421);

    let counter = 0;
    const makeInvoice = (amount, daysAgo, status) => {
      counter += 1;
      const clientId = 1 + (counter * 7) % CLIENTS.length;
      const itemIdx = counter % ITEMS.length;
      const item = ITEMS[itemIdx];
      const subtotal = Math.round((amount / 1.14) * 100) / 100;
      const tax = Math.round((amount - subtotal) * 100) / 100;
      const issue = iso(daysAgo, 9 + (counter % 8));
      const due = iso(daysAgo - 14, 12);
      const paid = status === 'مدفوعة' ? amount : 0;
      const number = `INV-${1044 + counter}`;
      const res = insertInvoice.run(
        number,
        clientId,
        1 + (counter % 2),
        subtotal,
        tax,
        amount,
        paid,
        status,
        issue,
        due,
        null
      );
      const id = Number(res.lastInsertRowid);
      const unitPrice = item[3];
      const qty = Math.max(1, Math.round(subtotal / unitPrice));
      insertLine.run(id, itemIdx + 1, item[0], qty, Math.round((subtotal / qty) * 100) / 100);
      return { id, number, amount, clientId, issue, paid };
    };

    const paidInvoices = [];
    for (let i = 0; i < paidAmounts.length; i += 1) {
      const daysAgo = i < 40 ? 0 + (i % 14) : 14 + ((i * 3) % 75);
      paidInvoices.push(makeInvoice(paidAmounts[i], daysAgo, 'مدفوعة'));
    }

    const openStatuses = ['مرسلة', 'متأخرة', 'مسودة'];
    const openInvoices = [];
    for (let i = 0; i < dueAmounts.length; i += 1) {
      const status = openStatuses[i % openStatuses.length];
      const daysAgo = 1 + ((i * 5) % 40);
      openInvoices.push(makeInvoice(dueAmounts[i], daysAgo, status));
    }

    const insertPayment = db.prepare(
      'INSERT INTO payments (invoice_id, client_id, amount, method, reference, created_at) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const methods = ['تحويل بنكي', 'محفظة إلكترونية', 'نقدي', 'شيك'];
    paidInvoices.forEach((inv, i) => {
      insertPayment.run(inv.id, inv.clientId, inv.amount, methods[i % methods.length], `PAY-${7000 + i}`, inv.issue);
    });

    const insertQuote = db.prepare(
      'INSERT INTO quotes (number, client_id, total, status, created_at, valid_until) VALUES (?, ?, ?, ?, ?, ?)'
    );
    const quoteStatuses = ['مرسل', 'مقبول', 'مرفوض', 'مسودة'];
    for (let i = 0; i < 26; i += 1) {
      const amount = 3200 + ((i * 1875) % 42000);
      insertQuote.run(
        `QT-${220 + i}`,
        1 + (i * 5) % CLIENTS.length,
        amount,
        quoteStatuses[i % quoteStatuses.length],
        iso(1 + i * 2, 10),
        iso(-12 - i, 12)
      );
    }

    const insertRecurring = db.prepare(
      'INSERT INTO recurring (client_id, title, amount, cycle, next_run, active) VALUES (?, ?, ?, ?, ?, ?)'
    );
    [
      [1, 'إدارة حسابات شهرية', 6500, 'شهري', 4],
      [4, 'دعم فني شهري', 4200, 'شهري', 7],
      [10, 'اشتراك نظام الفواتير', 1200, 'شهري', 11],
      [7, 'صيانة سنوية للأنظمة', 24000, 'سنوي', 26],
      [13, 'حملة إعلانية رقمية', 12500, 'ربع سنوي', 18],
    ].forEach(([client, title, amount, cycle, inDays]) =>
      insertRecurring.run(client, title, amount, cycle, iso(-inDays, 9), 1)
    );

    const insertExpense = db.prepare('INSERT INTO expenses (title, category, amount, created_at) VALUES (?, ?, ?, ?)');
    EXPENSES.forEach(([title, cat, amount, days]) => insertExpense.run(title, cat, amount, iso(days, 12)));

    const insertReminder = db.prepare(
      'INSERT INTO reminders (invoice_id, channel, message, send_at, status) VALUES (?, ?, ?, ?, ?)'
    );
    const overdue = openInvoices.filter((i) => i.amount > 0).slice(0, 5);
    overdue.forEach((inv, i) => {
      insertReminder.run(
        inv.id,
        i % 2 === 0 ? 'واتساب' : 'بريد إلكتروني',
        `تذكير بسداد الفاتورة ${inv.number}`,
        iso(-(i + 1), 10),
        i < 3 ? 'مجدول' : 'أُرسل'
      );
    });

    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }

  const k = one(
    "SELECT count(*) AS invoices, coalesce(sum(paid),0) AS collected, coalesce(sum(total - paid),0) AS due FROM invoices"
  );
  return { seeded: true, ...k };
}

const invokedDirectly = process.argv[1] && process.argv[1].endsWith('seed.js');
if (invokedDirectly) {
  console.log(JSON.stringify(seed({ force: process.argv.includes('--force') }), null, 2));
}
