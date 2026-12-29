const MONTHS = [
  'يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو',
  'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر',
];

const DAYS = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];

import { translateText } from './i18n.js';

const EN_MONTHS = ['January','February','March','April','May','June','July','August','September','October','November','December'];
const EN_DAYS = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

// The page language drives formatting. Views render from one code path; money and
// dates leave here already in the right language, so no number, date or currency
// ever travels through the translation dictionary.
let LANG = 'ar';
export function setLang(lang) { LANG = lang === 'en' ? 'en' : 'ar'; return LANG; }
export function currentLang() { return LANG; }

const nf = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 });
const nf2 = new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

// Seeded business details (the demo company's name and address) read in the page
// language. Anything an admin types is left exactly as typed.
export function seedText(value) {
  const v = String(value ?? '');
  return LANG === 'en' ? translateText(v) : v;
}

export function currencyLabel(value) {
  const v = String(value || '').trim();
  if (LANG === 'en') return v === 'ج' || v === 'ج.م' ? 'EGP' : v;
  return v === 'EGP' ? 'ج' : v;
}

export function money(value, currency) {
  const n = Number(value || 0);
  const unit = currency || (LANG === 'en' ? 'EGP' : 'ج');
  return `${nf.format(n)} ${unit}`;
}

export function money2(value, currency) {
  const n = Number(value || 0);
  const unit = currency || (LANG === 'en' ? 'EGP' : 'ج');
  return `${nf2.format(n)} ${unit}`;
}

export function num(value) {
  return nf.format(Number(value || 0));
}

export function pct(value) {
  return `${nf.format(Number(value || 0))}%`;
}

export function isoDate(date) {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function arDate(input) {
  const d = new Date(input);
  const months = LANG === 'en' ? EN_MONTHS : MONTHS;
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function arShortDate(input) {
  const d = new Date(input);
  const months = LANG === 'en' ? EN_MONTHS : MONTHS;
  return `${d.getDate()} ${months[d.getMonth()]}`;
}

// "16 Dec" in English, «16 ديسمبر» in Arabic - never "16/12", which an English
// reader has to guess at
export function chartDate(input) {
  return arShortDate(input);
}

export function arDay(input) {
  return (LANG === 'en' ? EN_DAYS : DAYS)[new Date(input).getDay()];
}

export function arDateTime(input) {
  const d = new Date(input);
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `${arShortDate(d)} · ${hh}:${mm}`;
}

export function daysAgo(n) {
  const d = new Date();
  d.setHours(9, 0, 0, 0);
  d.setDate(d.getDate() - n);
  return d;
}

export { MONTHS, DAYS };


// Success messages are written once per language instead of being pushed through
// the dictionary, because each one carries a value (a name, a number, a total)
// that has to land in the right place in the sentence.
export function flashMsg(lang, key, a = '', b = '') {
  const en = lang === 'en';
  const table = {
    clientAdded: () => (en ? `Added ${a}` : `تمت إضافة ${a}`),
    clientDeleted: () => (en ? 'Client deleted' : 'تم حذف العميل'),
    itemAdded: () => (en ? `Added ${a}` : `تمت إضافة ${a}`),
    itemDeleted: () => (en ? 'Item deleted' : 'تم حذف الصنف'),
    userAdded: () => (en ? `Added ${a}` : `تمت إضافة ${a}`),
    userDeleted: () => (en ? 'User deleted' : 'تم حذف المستخدم'),
    invoiceIssued: () =>
      en ? `Invoice ${a} issued, total ${b}` : `تم إصدار الفاتورة ${a} بإجمالي ${b}`,
    quoteIssued: () => (en ? `Quote ${a} issued` : `تم إصدار ${a}`),
    quoteIssuedTotal: () =>
      en ? `Quote ${a} issued, total ${b}` : `تم إصدار ${a} بإجمالي ${b}`,
    settingsSaved: () => (en ? 'Settings saved' : 'تم حفظ الإعدادات'),
  };
  return table[key] ? table[key]() : '';
}
