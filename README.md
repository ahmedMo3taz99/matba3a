This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.js`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

# نظام إدارة مخازن المطبعة 🖨️

نظام متكامل لإدارة مخازن المطبعة مع الطباعة والحسابات

## 📁 هيكل المشروع

```
app/
├── layout.js                    # Layout الرئيسي
├── page.js                      # الصفحة الرئيسية
└── global.js                    # Global Styles & Colors

components/
├── WarehousePage.js            # الصفحة الرئيسية (تجمع كل الفورمات)
├── Form1WarehouseReceiving.js  # فورم استلام الخامات
├── Form2PrintingStart.js       # فورم بدء الطباعة
├── Form3Accounting.js          # فورم الحسابات
└── InventoryDisplay.js         # عرض المخزون

image/
└── logo.png                     # شعار المطبعة
```

## 🎨 الألوان المستخدمة

- **Primary**: `#f67e09` (برتقاني)
- **Black**: `#000000` (أسود)
- وتدريجات مشتقة منهم

## ⚙️ المميزات

### ✅ الفورمات المترتبة:

1. **فورم 1 - استلام الخامات**

   - يوم الاستلام
   - نوع الخامة (بانر 320 أو بانر 220)
   - عدد الرولات (كل رول = 50 متر)

2. **فورم 2 - بدء الطباعة** (ما بتفتحش غير لما فورم 1 تخلص)

   - يوم البدء
   - نوع الخامة
   - عدد الأمتار المستخدمة
   - نوع العمل (تابع لمين)

3. **فورم 3 - الحسابات** (ما بتفتحش غير لما فورم 2 تخلص)
   - البيانات بتيجي ملينة من فورم 2
   - سعر المتر
   - الإجمالي (بيحسب تلقائياً)

### 🎯 المخزون الذكي:

- كل رول = 50 متر (ثابت)
- لما تدخل خامة جديدة، بيزود المخزون
- لما تستخدم، بيخصم من المتاح
- عرض المخزون بـ progress bar ملون

### ⚠️ التحذيرات:

- لو حاولت تاخد أمتار أكتر من المتاح → **صندوق أحمر** يحذرك
- Progress bar بيوضح النسبة (أحمر/أصفر/أخضر)
- البوكس بيقول كام متر متبقي

### 🔌 جاهز للـ API:

```javascript
// في كل component فيه أماكن جاهزة للـ API calls:

// Form 1
const response = await fetch("/api/warehouse/receive", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

// Form 2
const response = await fetch("/api/printing/start", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(data),
});

// Form 3
const response = await fetch("/api/accounting/calculate", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(finalData),
});
```

## 🚀 التشغيل

1. **حط الملفات في أماكنها:**

   ```
   app/
     - layout.js
     - page.js
     - global.js

   components/
     - WarehousePage.js
     - Form1WarehouseReceiving.js
     - Form2PrintingStart.js
     - Form3Accounting.js
     - InventoryDisplay.js

   image/
     - logo.png
   ```

2. **شغل المشروع:**

   ```bash
   npm run dev
   ```

3. **افتح البراوزر على:**
   ```
   http://localhost:3000
   ```

## 📦 الحزم المطلوبة

```json
{
  "dependencies": {
    "next": "^14.0.0",
    "react": "^18.0.0",
    "react-dom": "^18.0.0",
    "styled-components": "^6.0.0"
  }
}
```

## 💡 ملاحظات مهمة

1. **الـ CSS Variables**: كل الألوان في `global.js` كـ CSS variables عشان تشتغل مع Next.js
2. **'use client'**: كل الكومبوننتس فيها `'use client'` عشان الـ state والـ hooks
3. **RTL**: النظام كله RTL (من اليمين لليسار) للعربي
4. **الخطوط**: Cairo و Tajawal للعربي

## 🎯 المرحلة الجاية

- ربط الـ API الحقيقي
- إضافة صفحة تقارير
- طباعة الفواتير
- تصدير Excel

---

**صنع بكل حب ❤️ لمطبعتك**
