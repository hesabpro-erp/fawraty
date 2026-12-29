import { all, one, run } from './db.js';

export function kpis() {
  const inv = one(
    `SELECT count(*) AS invoices,
            coalesce(sum(paid),0) AS collected,
            coalesce(sum(total - paid),0) AS due,
            coalesce(sum(total),0) AS total
     FROM invoices`
  );
  const overdue = one("SELECT count(*) AS n FROM invoices WHERE status = 'متأخرة'");
  const quotes = one("SELECT count(*) AS n, coalesce(sum(total),0) AS v FROM quotes WHERE status = 'مرسل'");
  const expenses = one('SELECT coalesce(sum(amount),0) AS v FROM expenses');
  const month = one(
    `SELECT coalesce(sum(total),0) AS v FROM invoices
     WHERE strftime('%Y-%m', issue_date) = strftime('%Y-%m', 'now')`
  );
  return {
    invoices: inv.invoices,
    collected: inv.collected,
    due: inv.due,
    total: inv.total,
    overdue: overdue.n,
    openQuotes: quotes.n,
    openQuotesValue: quotes.v,
    expenses: expenses.v,
    monthSales: month.v,
  };
}

export function dailySeries(days = 14) {
  const rows = all(
    `SELECT date(issue_date,'localtime') AS day, sum(total) AS total, count(*) AS invoices
     FROM invoices
     WHERE date(issue_date,'localtime') >= date('now','localtime', ?)
     GROUP BY day ORDER BY day`,
    `-${days - 1} days`
  );
  const map = new Map(rows.map((r) => [r.day, r]));
  const series = [];
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    const row = map.get(key);
    series.push({ day: d.toISOString(), total: row ? row.total : 0, invoices: row ? row.invoices : 0 });
  }
  return series;
}

export function activity(limit = 5) {
  const invoices = all(
    `SELECT i.number, i.status, i.total, i.issue_date, c.name AS client
     FROM invoices i JOIN clients c ON c.id = i.client_id
     ORDER BY i.issue_date DESC LIMIT ?`,
    limit
  );
  return invoices.map((i) => ({
    title: `فاتورة ${i.number}`,
    detail: i.status,
    status: i.status,
    amount: i.total,
    date: i.issue_date,
  }));
}

export function invoicesList(limit = 40, status = '', offset = 0) {
  const where = status ? 'WHERE i.status = ?' : '';
  const params = status ? [status, limit, offset] : [limit, offset];
  return all(
    `SELECT i.*, c.name AS client, u.name AS issuer
     FROM invoices i JOIN clients c ON c.id = i.client_id JOIN users u ON u.id = i.user_id
     ${where}
     ORDER BY i.issue_date DESC, i.id DESC LIMIT ? OFFSET ?`,
    ...params
  );
}

export function invoicesCount(status = '') {
  const row = status
    ? one('SELECT count(*) AS n FROM invoices WHERE status = ?', status)
    : one('SELECT count(*) AS n FROM invoices');
  return row ? row.n : 0;
}

export function invoiceTotals() {
  return one(
    `SELECT count(*) AS n, coalesce(sum(total),0) AS total, coalesce(sum(paid),0) AS paid,
            coalesce(sum(total - paid),0) AS due FROM invoices`
  );
}

export function clientsList(limit = null, offset = 0) {
  const sql = `SELECT c.*, coalesce(sum(i.total),0) AS billed, coalesce(sum(i.total - i.paid),0) AS open
     FROM clients c LEFT JOIN invoices i ON i.client_id = c.id
     GROUP BY c.id ORDER BY billed DESC, c.id`;
  if (limit == null) return all(sql);
  return all(`${sql} LIMIT ? OFFSET ?`, limit, offset);
}

export function clientsCount() {
  return one('SELECT count(*) AS n FROM clients').n;
}

export function itemsList() {
  return all(
    `SELECT it.*, coalesce(sum(ii.qty * ii.price),0) AS billed, coalesce(sum(ii.qty),0) AS qty
     FROM items it LEFT JOIN invoice_items ii ON ii.item_id = it.id
     GROUP BY it.id ORDER BY billed DESC`
  );
}

export function quotesList() {
  return all(
    `SELECT q.*, c.name AS client FROM quotes q JOIN clients c ON c.id = q.client_id
     ORDER BY q.created_at DESC LIMIT 40`
  );
}

export function paymentsList(limit = 40, offset = 0) {
  return all(
    `SELECT p.*, c.name AS client, i.number FROM payments p
     JOIN clients c ON c.id = p.client_id LEFT JOIN invoices i ON i.id = p.invoice_id
     ORDER BY p.created_at DESC, p.id DESC LIMIT ? OFFSET ?`,
    limit,
    offset
  );
}

export function paymentsCount() {
  return one('SELECT count(*) AS n FROM payments').n;
}

export function paymentsStats() {
  return one('SELECT count(*) AS n, coalesce(sum(amount),0) AS total FROM payments');
}

export function recurringList() {
  return all(
    `SELECT r.*, c.name AS client FROM recurring r JOIN clients c ON c.id = r.client_id ORDER BY r.next_run`
  );
}

export function expensesList() {
  return all('SELECT * FROM expenses ORDER BY created_at DESC');
}

export function remindersList() {
  return all(
    `SELECT r.*, i.number, c.name AS client FROM reminders r
     LEFT JOIN invoices i ON i.id = r.invoice_id LEFT JOIN clients c ON c.id = i.client_id
     ORDER BY r.send_at DESC`
  );
}

export function monthlySeries() {
  return all(
    `SELECT strftime('%Y-%m', issue_date) AS month, sum(total) AS total, sum(paid) AS paid, count(*) AS n
     FROM invoices GROUP BY month ORDER BY month DESC LIMIT 6`
  );
}

export function topClients(limit = 6) {
  return all(
    `SELECT c.name, sum(i.total) AS billed, sum(i.total - i.paid) AS open, count(*) AS invoices
     FROM invoices i JOIN clients c ON c.id = i.client_id
     GROUP BY c.id ORDER BY billed DESC LIMIT ?`,
    limit
  );
}

export function statusBreakdown() {
  return all('SELECT status, count(*) AS n, sum(total) AS total FROM invoices GROUP BY status ORDER BY n DESC');
}

export function settingsAll() {
  const rows = all('SELECT key, value FROM settings');
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export function clients() {
  return all('SELECT id, name FROM clients ORDER BY name');
}

export function items() {
  return all('SELECT id, name, price FROM items ORDER BY name');
}

export function recentInvoices(limit = 4) {
  return all(
    `SELECT i.number, i.status, i.total, c.name AS client FROM invoices i
     JOIN clients c ON c.id = i.client_id ORDER BY i.issue_date DESC LIMIT ?`,
    limit
  );
}

export function lastPayment() {
  return one(
    `SELECT p.amount, p.method, p.created_at, c.name AS client FROM payments p
     JOIN clients c ON c.id = p.client_id ORDER BY p.created_at DESC LIMIT 1`
  );
}


// ---------- clients ----------
export function createClient({ name, contact, phone, city, taxNo }) {
  const r = run(
    'INSERT INTO clients (name, contact, phone, city, tax_no) VALUES (?, ?, ?, ?, ?)',
    name, contact, phone, city, taxNo || null
  );
  return Number(r.lastInsertRowid);
}

export function clientInvoiceCount(id) {
  return one('SELECT count(*) AS n FROM invoices WHERE client_id = ?', id).n;
}

export function deleteClient(id) {
  if (clientInvoiceCount(id) > 0) return { ok: false, error: 'العميل عنده فواتير، مش ممكن يتحذف' };
  run('DELETE FROM clients WHERE id = ?', id);
  return { ok: true };
}

// ---------- items ----------
export function createItem({ name, kind, unit, price, taxRate }) {
  const r = run(
    'INSERT INTO items (name, kind, unit, price, tax_rate) VALUES (?, ?, ?, ?, ?)',
    name, kind, unit, price, taxRate
  );
  return Number(r.lastInsertRowid);
}

export function itemUsageCount(id) {
  return one('SELECT count(*) AS n FROM invoice_items WHERE item_id = ?', id).n;
}

export function deleteItem(id) {
  if (itemUsageCount(id) > 0) return { ok: false, error: 'الصنف مستخدم في فواتير، مش ممكن يتحذف' };
  run('DELETE FROM items WHERE id = ?', id);
  return { ok: true };
}

// ---------- users ----------
export function usersList(limit = null, offset = 0) {
  const sql = 'SELECT id, name, email, role, job_title FROM users ORDER BY id';
  if (limit == null) return all(sql);
  return all(`${sql} LIMIT ? OFFSET ?`, limit, offset);
}

export function usersCount() {
  return one('SELECT count(*) AS n FROM users').n;
}

export function adminCount() {
  return one("SELECT count(*) AS n FROM users WHERE role = 'admin'").n;
}

export function createUser({ name, email, passwordHash, role, jobTitle }) {
  const r = run(
    'INSERT INTO users (name, email, password_hash, role, job_title) VALUES (?, ?, ?, ?, ?)',
    name, email, passwordHash, role, jobTitle
  );
  return Number(r.lastInsertRowid);
}

export function deleteUser(id) {
  run('DELETE FROM users WHERE id = ?', id);
}

// The number the next invoice will carry, worked out from the highest one issued.
export function nextInvoiceNumber() {
  const rows = all("SELECT number FROM invoices");
  let max = 0;
  for (const r of rows) {
    const n = Number(String(r.number).replace(/[^0-9]/g, ''));
    if (Number.isFinite(n) && n > max) max = n;
  }
  const prefix = settingsAll().invoice_prefix || 'INV';
  return `${prefix}-${max + 1}`;
}
