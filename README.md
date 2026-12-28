# Fawraty · فاتورة

نظام فواتير وتحصيل عربي (RTL) للمكاتب والشركات الصغيرة: صفحة تعريفية، لوحة تحكم، وتطبيق موبايل لصاحب النشاط — مع قاعدة بيانات حقيقية وبيانات تجريبية جاهزة.

Arabic-first (RTL) invoicing & billing system: landing page, admin dashboard, and an owner mobile app.

![Landing page](docs/screenshots/01-landing.png)

## الشاشات · Screens

| Route | Screen |
| --- | --- |
| `/` | صفحة تعريفية: هيرو، KPI، رسم بياني، كروت مستندات، مميزات، أسعار |
| `/login` | تسجيل الدخول + ثلاثة حسابات تجريبية |
| `/app` | لوحة التحكم: 312 فاتورة، المحصّل، المستحق، أداء 14 يوم، آخر النشاط، متأخرات |
| `/app/clients` | العملاء والأرصدة |
| `/app/items` | الأصناف والخدمات بأسعارها وضريبتها |
| `/app/quotes` | عروض الأسعار وحالاتها |
| `/app/invoices` | إصدار فاتورة + سجل الفواتير مع فلترة بالحالة |
| `/app/payments` | المدفوعات وطرق الدفع |
| `/app/recurring` | الفواتير المتكررة |
| `/app/expenses` | المصروفات |
| `/app/reminders` | تذكيرات التحصيل |
| `/app/reports` | تقارير: مبيعات يومية، أعلى العملاء، حسب الحالة، آخر 6 شهور |
| `/app/settings` | بيانات النشاط والضريبة والصلاحيات (مدير فقط) |
| `/m/owner` | تطبيق صاحب النشاط: آخر فاتورة، عرض سعر، المستحق، إصدار فاتورة |

## حسابات التجربة · Demo accounts

| الدور | البريد | كلمة المرور | يفتح |
| --- | --- | --- | --- |
| مدير | `admin@fawraty.app` | `admin1234` | لوحة التحكم كاملة + الإعدادات |
| محاسب | `staff@fawraty.app` | `staff1234` | كل الشاشات ما عدا الإعدادات |
| صاحب نشاط | `merchant@fawraty.app` | `merchant1234` | تطبيق الموبايل `/m/owner` |

الدخول السريع للعرض: `/login/demo/admin`, `/login/demo/staff`, `/login/demo/merchant` (عطّله بـ `DISABLE_QUICK_LOGIN=1`).

## التشغيل · Run

يتطلب Node.js 22.5+ (يستخدم `node:sqlite` المدمج). لا حزم خارجية ولا خطوة بناء.

```bash
npm start          # http://localhost:3000
npm run reset      # حذف القاعدة وإعادة الزرع
PORT=4000 npm start
```

قاعدة البيانات تُنشأ وتُزرع تلقائيًا في `data/fawraty.db` عند أول تشغيل.

## المكدس · Stack

- Node.js 22 HTTP server مدمج، عرض HTML من السيرفر لكل طلب.
- SQLite عبر `node:sqlite`.
- صفر تبعيات: لا `npm install`.
- جلسات بكوكي موقّع HMAC، كلمات مرور بـ `scrypt`.
- CSS واحد مكتوب يدويًا، RTL، متجاوب عند 1080px و760px.
- خطوط Tajawal وNoto Color Emoji مستضافة محليًا.
- صلاحيات على السيرفر: `admin` كل شيء، `staff` بدون `/app/settings`، `merchant` تطبيق الموبايل فقط.

## البيانات · Data

الجداول: `users`, `clients`, `items`, `invoices`, `invoice_items`, `quotes`, `payments`, `recurring`, `expenses`, `reminders`, `settings`.

البيانات التجريبية: 18 عميل، 12 صنف/خدمة، 312 فاتورة (300 مدفوعة و12 مفتوحة)، 300 دفعة، 26 عرض سعر، 5 فواتير متكررة، 12 مصروف، 5 تذكيرات.

الأرقام من القاعدة نفسها: إجمالي الفواتير 312، المحصّل 186,500 ج، المستحق 24,300 ج — نفس أرقام الموكاب.

## ملاحظات · Notes

- إصدار فاتورة من `/app/invoices` أو `/m/owner` يكتب في `invoices` و`invoice_items`، ويسجّل دفعة إذا كانت مدفوعة.
- بيانات العرض تجريبية، والفوتر يذكر ذلك.
- غيّر `SESSION_SECRET` في الإنتاج.
