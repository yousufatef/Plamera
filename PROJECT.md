# منصة حي بالميرا

> المرجع الأساسي للمشروع. اقرأه قبل كتابة أي كود، وحدّثه مع أي قرار جديد.

## 1. نظرة عامة

موقع متوافق مع الموبايل (بدون تطبيق) لتنظيم التواصل بين السكان وإدارة الحي: الأخبار، المشروعات، الشكاوى، المساهمات، المصروفات.
المنصة هي **السجل المرجعي** للحي، والنقاش يستمر على WhatsApp.

- اللغة: العربية فقط (RTL) في المرحلة الأولى.
- **لا توجد مدفوعات إلكترونية**؛ التسجيل المالي يدوي.

### هوية الواجهة

- الاسم الظاهر هو «حي بالميرا». يظهر طابع أرض النخيل في علامة السعفة والمشهد الافتتاحي.
- ألوان الهوية هي الأخضر النخيلي `#24483A`، والعاجي `#FBF7EF`، والرملي `#EDE0CA`، والبني الداكن `#29251F`. تُعرّف الألوان والمسافات والحواف وحالات التركيز والحركة في نظام تصميم مشترك.
- تستخدم مقدمة الرئيسية طبقات CSS 3D تستجيب للتمرير والمؤشر، مع تكوين ثابت عند تقليل الحركة أو تعذّر عرض العمق. تستمر قراءة المحتوى والتنقل على الموبايل أثناء الحركة.

## 2. الاستاك

| الجزء | الأداة |
|---|---|
| Framework | Next.js (App Router) + TypeScript (strict) |
| UI | Tailwind CSS + shadcn/ui |
| الخطوط | Alexandria (العناوين)، IBM Plex Sans Arabic (النصوص) عبر `next/font/google` |
| قاعدة البيانات | Neon (PostgreSQL) |
| ORM | Drizzle + drizzle-kit |
| Auth | Better Auth + phoneNumber plugin |
| الملفات | Cloudflare R2 |
| التحقق | Zod + React Hook Form |

ملاحظة: استخدم درايفر يدعم الـ transactions التفاعلية (`drizzle-orm/neon-serverless`)، وليس `neon-http`.

## 3. هيكل المشروع

```
src/
  app/
    (public)/          # الرئيسية، الأخبار، المشروعات، الملخص المالي، التواصل
    (auth)/            # تسجيل، دخول، OTP، استرجاع كلمة المرور
    (resident)/portal/ # الشكاوى، المصروفات، وسائل المساهمة، الإشعارات
    (admin)/admin/     # لوحة التحكم
    api/auth/[...all]/ # Better Auth
  features/
    news/
    projects/
    complaints/
    finance/
    residents/
    notifications/
      components/      # مكونات خاصة بالـ feature
      actions.ts       # Server Actions (الكتابة)
      queries.ts       # القراءة
      schema.ts        # Zod
  components/
    ui/                # shadcn/ui
    shared/            # مكونات مشتركة
    custom/            # مكونات مخصصة
  db/
    schema/            # ملف لكل مجال
    migrations/
    index.ts
    seed.ts
  lib/
    auth.ts
    permissions.ts
    audit.ts
    money.ts
    storage.ts
    env.ts             # التحقق من متغيرات البيئة
  proxy.ts             # توجيه مبدئي (middleware.ts قبل Next 16)
```

## 4. قواعد المعمارية

1. `app/` للصفحات والتجميع فقط؛ المنطق داخل `features/`.
2. Server Components هي الأساس، و`"use client"` عند الحاجة للتفاعل فقط.
3. كل Server Action بالترتيب: الجلسة ← الصلاحية ← Zod ← التنفيذ ← سجل العمليات.
4. فحص الصلاحيات يتم في السيرفر داخل كل action و query. `proxy.ts` وإخفاء الأزرار لا يكفيان.
5. الـ queries ترجع الحقول المطلوبة فقط، حتى لا تتسرب بيانات شخصية.
6. لا يتم عمل cache عام لأي بيانات خاصة بالسكان.
7. قبل عمل component جديد ابحث في `shared/` و`custom/`.
8. استخدم `ms-` `me-` `ps-` `pe-` `text-start` بدل اتجاهات left/right.

## 5. قاعدة البيانات

| الجدول | أهم الحقول |
|---|---|
| users | name, phone (unique), residencyType, unitId, verificationStatus |
| sessions, accounts, verifications | جداول Better Auth |
| units | building, street, number, maxAccounts |
| user_permissions | userId, permission, scope |
| news | title, body, category, publishedAt, approvedBy |
| projects | name, description, category, targetCost, executionPercent, status |
| project_updates | projectId, body, createdBy |
| complaints | trackingNo, userId, category, description, location, hideName, status |
| complaint_supporters | complaintId, userId (unique معًا) |
| complaint_history | complaintId, fromStatus, toStatus, changedBy |
| transactions | type, amount, projectId, userId, status, receiptNo, createdBy, approvedBy, reversesId, reason |
| reconciliations | month, summary, publishedAt |
| payment_methods | type, label, details, active |
| contacts | label, phone, visibility |
| attachments | ownerType, ownerId, key, visibility |
| notifications | userId, title, readAt |
| audit_log | actorId, action, entity, entityId, before, after, createdAt |

**الحالات**
- الحساب: `unverified → verified`، ويمكن `suspended`.
- الشكوى: `submitted → under_review → in_progress → resolved → closed`.
- الحركة المالية: `pending → approved` أو `rejected`.

نسبة التمويل **محسوبة** من المساهمات المعتمدة، ونسبة التنفيذ **يدوية**، ولا تُدمجان.

## 6. الصلاحيات

| الدور | الأساس |
|---|---|
| زائر | المحتوى العام |
| ساكن | حسابه، وخدمات السكان بعد التحقق فقط |
| مشرف | متابعة الشكاوى ونشر التحديثات حسب صلاحياته |
| مدير | السكان والمحتوى والمالية والصلاحيات وسجل العمليات |

الصلاحيات تُمنح لكل مسؤول على حدة، مثل: `complaints.manage`، `news.publish`، `residents.verify` (بنطاق عمارة أو شارع)، `finance.create`، `finance.approve`.

## 7. القواعد المالية (إلزامية)

- المبالغ أعداد صحيحة **بالقرش** (`bigint`).
- من سجل الحركة لا يعتمدها (check constraint + فحص في الكود).
- لا حذف ولا تعديل للحركة المعتمدة (database trigger)؛ التصحيح بقيد عكسي مع السبب.
- رقم إيصال فريد لكل مساهمة، ولا تُحسب إلا بعد الاعتماد.
- مطابقة شهرية وينشر ملخصها للسكان المتحقق منهم.
- مصير الفائض أو إلغاء المشروع يعلن قبل الجمع.

## 8. الخصوصية والأمان

- الملخص المالي العام بدون أسماء أو فواتير أو أرقام حسابات.
- الفواتير تُطمس بياناتها الشخصية قبل الرفع، وتُعرض بروابط مؤقتة.
- الشكوى المخفية الاسم: لا يُرسل الاسم للسكان من السيرفر أصلًا.
- حدود لمحاولات الدخول وإرسال OTP.
- موافقة على سياسة الخصوصية عند التسجيل، وإمكانية طلب التصحيح أو الحذف.
- مراعاة القانون 151 لسنة 2020.
- نسخ احتياطي دوري (`pg_dump`) خارج Neon، مع تجربة الاسترجاع.

## 9. مراحل التنفيذ

### المرحلة 1: النموذج التجريبي
- [ ] إعداد المشروع و RTL والخطوط والألوان
- [ ] الـ layout العام
- [ ] الرئيسية والأخبار والمشروعات ببيانات تجريبية
- [ ] تجربة مع مجموعة من السكان

### المرحلة 2: النسخة الأولى
- [ ] Neon و Drizzle والجداول والـ seed
- [ ] الحسابات و OTP (في التطوير يُطبع في الـ console)
- [ ] التحقق من السكن والصلاحيات وسجل العمليات
- [ ] إدارة الأخبار
- [ ] الشكاوى و«وأنا كمان»
- [ ] المصروفات والفواتير والملخص المالي
- [ ] وسائل التحويل ولوحة إدارة أساسية

### المرحلة 3: التوسع
- [ ] إدارة تفصيلية للمشروعات
- [ ] الإشعارات
- [ ] التقارير المالية المتقدمة
- [ ] المتطوعين
- [ ] التصويت على الأولويات

## متابعة التقدم (إلزامي)

قبل كتابة أي كود، أنشئ ملف `IMPLEMENTATION_CHECKLIST.md` في root المشروع:

- قسّم كل مرحلة في القسم 9 إلى features، وكل feature إلى مهام صغيرة قابلة للاختبار (الجداول، الـ queries، الـ actions، الصلاحيات، الواجهة، الاختبار).
- الحالات: `[ ]` لم تبدأ، `[~]` جارية، `[x]` منتهية، `[!]` متوقفة (مع ذكر السبب).
- في أعلى الملف جدول ملخص: المرحلة، المنتهي من الإجمالي، النسبة.
- لا تعلّم مهمة `[x]` إلا بعد نجاح `lint` و type check و`build` وتجربة المهمة فعليًا.
- حدّث الملف والملخص بعد كل مهمة، وأضف أي مهمة جديدة تظهر أثناء التنفيذ.
- في بداية كل جلسة اقرأ الملف وأكمل من آخر مهمة.

هذا الملف هو المرجع لحالة التقدم، والقسم 9 يحدد نطاق المراحل فقط.

## 10. متغيرات البيئة

نستخدم مشروعَي Neon منفصلين للتطوير والإنتاج، ولكلّ منهما بيانات اتصال خاصة به.

| البيئة | مكان ضبط `DATABASE_URL` |
| --- | --- |
| التطوير المحلي | `.env.development.local` باستخدام رابط قاعدة التطوير |
| الإنتاج | متغير بيئة على منصة الاستضافة باستخدام رابط قاعدة الإنتاج |

يقرأ Next.js ملف `.env.local` في البيئتين، لذلك تُضبط وصلة قاعدة البيانات في المكان المخصص لكل بيئة أعلاه.

```
DATABASE_URL=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=
R2_ACCOUNT_ID=
R2_ACCESS_KEY_ID=
R2_SECRET_ACCESS_KEY=
R2_BUCKET=
OTP_PROVIDER_KEY=
```

## 11. قرارات معلقة

- [ ] مزود الـ OTP (SMS أو WhatsApp)
- [ ] الاستضافة
- [ ] الكيان المسؤول عن جمع الأموال (قبل أي تحصيل)
- [ ] هل يرى السكان كل الشكاوى أم العامة فقط؟
- [ ] مراجعة قانونية لاستضافة البيانات خارج مصر
