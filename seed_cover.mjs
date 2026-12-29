// Seeded-data coverage: every Arabic value stored in the database must come out
// of the dictionary with no Arabic left. A page count of zero only proves the
// rendered pages carried no Arabic letters; this proves the data behind them maps.
import { DatabaseSync } from 'node:sqlite';
import { translateText } from './src/i18n.js';

const db = new DatabaseSync(process.argv[2] || 'data/fawraty.db');
const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map((r) => r.name);
const AR = /[\u0600-\u06FF]/;
let checked = 0;
const misses = [];
for (const t of tables) {
  const cols = db.prepare(`PRAGMA table_info(${t})`).all().filter((c) => /TEXT/i.test(c.type)).map((c) => c.name);
  for (const c of cols) {
    const rows = db.prepare(`SELECT DISTINCT "${c}" AS v FROM "${t}" WHERE "${c}" IS NOT NULL`).all();
    for (const { v } of rows) {
      if (typeof v !== 'string' || !AR.test(v)) continue;
      checked++;
      const out = translateText(v);
      // the stored currency is rendered through currencyLabel(), not the dictionary
      const isCurrency = t === 'settings' && c === 'value' && v.length <= 4 && /^[\u0600-\u06FF.]+$/.test(v);
      if (AR.test(out) && !isCurrency) misses.push({ table: t, column: c, value: v, out });
    }
  }
}
console.log(`tables=${tables.length} arabic values checked=${checked} untranslated=${misses.length}`);
for (const m of misses.slice(0, 60)) console.log(`  ${m.table}.${m.column}: ${m.value}  ->  ${m.out}`);
