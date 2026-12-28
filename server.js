import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { one, run, isSeeded } from './src/db.js';
import { seed } from './src/seed.js';
import { verifyPassword, signSession, readSession } from './src/auth.js';
import * as q from './src/queries.js';
import { landingPage } from './src/views/landing.js';
import { loginPage } from './src/views/login.js';
import { doc } from './src/views/layout.js';
import * as admin from './src/views/admin.js';
import { ownerApp } from './src/views/mobile.js';
import { money } from './src/format.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PUBLIC_DIR = path.join(__dirname, 'public');
const PORT = Number(process.env.PORT || 3000);

if (!isSeeded()) {
  seed();
  console.log('seeded demo database');
}

const MIME = {
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
};

function parseCookies(header = '') {
  const out = {};
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > -1) out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
  }
  return out;
}

function currentUser(req) {
  const token = parseCookies(req.headers.cookie || '').hp_session;
  const session = readSession(token);
  if (!session) return null;
  return one('SELECT * FROM users WHERE id = ?', session.uid) || null;
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (c) => {
      raw += c;
      if (raw.length > 1e6) req.destroy();
    });
    req.on('end', () => resolve(new URLSearchParams(raw)));
    req.on('error', reject);
  });
}

function redirect(res, location, headers = {}) {
  res.writeHead(302, { Location: location, ...headers });
  res.end();
}

function sendHtml(res, html, status = 200) {
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8' });
  res.end(html);
}

function serveStatic(req, res, pathname) {
  const file = path.join(PUBLIC_DIR, pathname.replace(/^\/+/, ''));
  if (!file.startsWith(PUBLIC_DIR) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) return false;
  const ext = path.extname(file);
  const body = fs.readFileSync(file);
  res.writeHead(200, {
    'Content-Type': MIME[ext] || 'application/octet-stream',
    'Cache-Control': ext === '.woff2' ? 'public, max-age=31536000, immutable' : 'public, max-age=60',
    'Content-Length': body.length,
  });
  res.end(body);
  return true;
}

function homeFor(user) {
  if (!user) return '/login';
  if (user.role === 'merchant') return '/m/owner';
  return '/app';
}

function createInvoice({ clientId, itemId, qty, status, userId }) {
  const item = one('SELECT * FROM items WHERE id = ?', itemId);
  if (!item) return { ok: false, error: 'الصنف غير موجود' };
  if (!(qty > 0)) return { ok: false, error: 'الكمية غير صحيحة' };
  const subtotal = Math.round(item.price * qty * 100) / 100;
  const tax = Math.round(subtotal * (item.tax_rate / 100) * 100) / 100;
  const total = Math.round((subtotal + tax) * 100) / 100;
  const maxId = one('SELECT coalesce(max(id),0) AS m FROM invoices').m;
  const number = `INV-${1045 + maxId}`;
  const now = new Date();
  const due = new Date(now.getTime() + 14 * 86400000);
  const res = run(
    `INSERT INTO invoices (number, client_id, user_id, subtotal, tax, total, paid, status, issue_date, due_date, notes)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    number,
    clientId,
    userId,
    subtotal,
    tax,
    total,
    status === 'مدفوعة' ? total : 0,
    status,
    now.toISOString(),
    due.toISOString(),
    null
  );
  const id = Number(res.lastInsertRowid);
  run('INSERT INTO invoice_items (invoice_id, item_id, description, qty, price) VALUES (?, ?, ?, ?, ?)', id, itemId, item.name, qty, item.price);
  if (status === 'مدفوعة') {
    run(
      'INSERT INTO payments (invoice_id, client_id, amount, method, reference, created_at) VALUES (?, ?, ?, ?, ?, ?)',
      id,
      clientId,
      total,
      'تحويل بنكي',
      `PAY-${8000 + id}`,
      now.toISOString()
    );
  }
  return { ok: true, number, total };
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = decodeURIComponent(url.pathname);
  const msg = url.searchParams.get('msg') || '';
  const err = url.searchParams.get('err') || '';

  if (pathname.startsWith('/api/health')) {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ ok: true, invoices: one('SELECT count(*) AS n FROM invoices').n }));
    return;
  }

  if (serveStatic(req, res, pathname)) return;

  const user = currentUser(req);

  try {
    if (pathname === '/' && req.method === 'GET') {
      const series = q.dailySeries(14);
      const recent = q.recentInvoices(4);
      const paid = q.invoicesList(1, 'مدفوعة')[0];
      const overdue = q.invoicesList(1, 'متأخرة')[0];
      const quote = q.quotesList()[0];
      const pay = q.lastPayment();
      const featured = [
        paid && { icon: '🧾', title: `فاتورة ${paid.number}`, note: paid.status },
        quote && { icon: '📄', title: `عرض سعر ${quote.number.replace('QT-', '')}`, note: quote.status },
        overdue && { icon: '⏰', title: `فاتورة ${overdue.number}`, note: overdue.status },
        pay && { icon: '💳', title: 'دفعة جديدة', note: money(pay.amount) },
      ].filter(Boolean);
      sendHtml(res, landingPage({ kpis: q.kpis(), series, featured }));
      return;
    }

    if (pathname === '/login' && req.method === 'GET') {
      if (user) return redirect(res, homeFor(user));
      sendHtml(res, loginPage({ kpis: q.kpis(), next: url.searchParams.get('next') || '' }));
      return;
    }

    if (pathname === '/login' && req.method === 'POST') {
      const body = await readBody(req);
      const email = String(body.get('email') || '').trim().toLowerCase();
      const found = one('SELECT * FROM users WHERE lower(email) = ?', email);
      if (!found || !verifyPassword(String(body.get('password') || ''), found.password_hash)) {
        sendHtml(res, loginPage({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة', kpis: q.kpis() }), 401);
        return;
      }
      const token = signSession({ uid: found.id, exp: Date.now() + 7 * 86400000 });
      redirect(res, body.get('next') || homeFor(found), {
        'Set-Cookie': `hp_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 86400}`,
      });
      return;
    }

    if (pathname.startsWith('/login/demo/') && req.method === 'GET') {
      if (process.env.DISABLE_QUICK_LOGIN === '1') return redirect(res, '/login');
      const target = one('SELECT * FROM users WHERE role = ?', pathname.split('/').pop());
      if (!target) return redirect(res, '/login');
      const token = signSession({ uid: target.id, exp: Date.now() + 7 * 86400000 });
      redirect(res, homeFor(target), {
        'Set-Cookie': `hp_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 86400}`,
      });
      return;
    }

    if (pathname === '/logout') {
      redirect(res, '/', { 'Set-Cookie': 'hp_session=; Path=/; HttpOnly; Max-Age=0' });
      return;
    }

    if (pathname.startsWith('/app')) {
      if (!user) return redirect(res, `/login?next=${encodeURIComponent(pathname)}`);
      if (!['admin', 'staff'].includes(user.role)) return redirect(res, homeFor(user));

      if (pathname === '/app') {
        sendHtml(res, admin.dashboardPage({
          user,
          kpis: q.kpis(),
          series: q.dailySeries(14),
          activity: q.activity(5),
          overdueList: q.invoicesList(4, 'متأخرة'),
          quotes: q.quotesList(),
          flash: msg,
        }));
        return;
      }

      if (pathname === '/app/clients') {
        sendHtml(res, admin.clientsPage({ user, clients: q.clientsList(), flash: msg }));
        return;
      }

      if (pathname === '/app/items') {
        sendHtml(res, admin.itemsPage({ user, items: q.itemsList(), flash: msg }));
        return;
      }

      if (pathname === '/app/quotes') {
        sendHtml(res, admin.quotesPage({ user, quotes: q.quotesList(), flash: msg }));
        return;
      }

      if (pathname === '/app/invoices') {
        const status = url.searchParams.get('status') || '';
        sendHtml(res, admin.invoicesPage({
          user,
          invoices: q.invoicesList(40, status),
          totals: q.invoiceTotals(),
          clients: q.clients(),
          items: q.items(),
          status,
          flash: msg,
          error: err,
        }));
        return;
      }

      if (pathname === '/app/invoices/new' && req.method === 'POST') {
        const body = await readBody(req);
        const result = createInvoice({
          clientId: Number(body.get('client_id')),
          itemId: Number(body.get('item_id')),
          qty: Number(body.get('qty')),
          status: body.get('status') || 'مرسلة',
          userId: user.id,
        });
        redirect(res, result.ok
          ? `/app/invoices?msg=${encodeURIComponent(`تم إصدار الفاتورة ${result.number} بإجمالي ${result.total}`)}`
          : `/app/invoices?err=${encodeURIComponent(result.error)}`);
        return;
      }

      if (pathname === '/app/payments') {
        sendHtml(res, admin.paymentsPage({ user, payments: q.paymentsList(30), kpis: q.kpis(), flash: msg }));
        return;
      }

      if (pathname === '/app/recurring') {
        sendHtml(res, admin.recurringPage({ user, rows: q.recurringList(), flash: msg }));
        return;
      }

      if (pathname === '/app/expenses') {
        sendHtml(res, admin.expensesPage({ user, rows: q.expensesList(), kpis: q.kpis(), flash: msg }));
        return;
      }

      if (pathname === '/app/reminders') {
        sendHtml(res, admin.remindersPage({ user, rows: q.remindersList(), flash: msg }));
        return;
      }

      if (pathname === '/app/reports') {
        sendHtml(res, admin.reportsPage({
          user,
          series: q.dailySeries(14),
          months: q.monthlySeries(),
          topClients: q.topClients(6),
          statuses: q.statusBreakdown(),
          kpis: q.kpis(),
        }));
        return;
      }

      if (pathname === '/app/settings') {
        if (user.role !== 'admin') return redirect(res, '/app?err=' + encodeURIComponent('الإعدادات للمدير فقط'));
        if (req.method === 'POST') {
          const body = await readBody(req);
          for (const key of ['company_name', 'phone', 'address', 'tax_no', 'currency', 'tax_rate']) {
            const value = String(body.get(key) || '').trim();
            if (value) {
              run('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value', key, value);
            }
          }
          redirect(res, `/app/settings?msg=${encodeURIComponent('تم حفظ الإعدادات')}`);
          return;
        }
        sendHtml(res, admin.settingsPage({ user, settings: q.settingsAll(), flash: msg }));
        return;
      }

      sendHtml(res, doc({ title: 'غير موجود', body: '<p style="padding:40px">الصفحة غير موجودة</p>' }), 404);
      return;
    }

    if (pathname.startsWith('/m/owner')) {
      if (!user) return redirect(res, '/login?next=/m/owner');
      if (!['merchant', 'admin'].includes(user.role)) return redirect(res, homeFor(user));

      if (pathname === '/m/owner/new' && req.method === 'POST') {
        const body = await readBody(req);
        const result = createInvoice({
          clientId: Number(body.get('client_id')),
          itemId: Number(body.get('item_id')),
          qty: Number(body.get('qty')),
          status: 'مرسلة',
          userId: user.id,
        });
        redirect(res, result.ok
          ? `/m/owner?msg=${encodeURIComponent(`تم إصدار ${result.number} بإجمالي ${result.total}`)}`
          : `/m/owner?act=new&err=${encodeURIComponent(result.error)}`);
        return;
      }

      const lastInvoice = one('SELECT * FROM invoices ORDER BY issue_date DESC LIMIT 1');
      const openQuote = one("SELECT * FROM quotes WHERE status = 'مرسل' ORDER BY created_at DESC LIMIT 1");
      sendHtml(res, ownerApp({
        user,
        lastInvoice,
        openQuote,
        due: q.kpis().due,
        clients: q.clients(),
        items: q.items(),
        act: url.searchParams.get('act') || '',
        flash: msg,
        error: err,
      }));
      return;
    }

    sendHtml(res, doc({
      title: 'غير موجود · Fawraty',
      body: `<div style="min-height:100vh;display:grid;place-items:center;text-align:center;padding:30px">
        <div><h1 style="font-size:34px">404</h1><p style="color:#6b7a90;margin:8px 0 18px">الصفحة غير موجودة</p>
        <a class="btn" href="/">الرئيسية</a></div></div>`,
    }), 404);
  } catch (error) {
    console.error(error);
    sendHtml(res, doc({
      title: 'خطأ',
      body: `<div style="padding:40px"><h1>حدث خطأ</h1><p style="color:#6b7a90">${String(error.message)}</p><a class="btn" href="/">الرئيسية</a></div>`,
    }), 500);
  }
});

server.listen(PORT, () => console.log(`Fawraty running on http://localhost:${PORT}`));
