# LNF Pay Admin

لوحة إدارة LNF Pay: Next.js 16 وReact 19 وReact Query وZod، على نفس Laravel API.

## التشغيل

```bash
corepack enable
pnpm install
pnpm dev        # http://localhost:3000
```

- `pnpm build` ثم `pnpm start` للإنتاج.
- `pnpm check` لفحص الأنواع، و`pnpm test` للاختبارات.
- لتغيير عنوان الـ API: انسخ `.env.example` إلى `.env.local`.

## ملف التحكم الواحد

`shared/config/app.config.ts` فيه الاسم وألوان الوضعين (`theme.light` و`theme.dark`) والعملات والحالات وعنوان الـ API ومدة الكاش والمسارات والقائمة الجانبية.

- اللوجوهات في `public/brand`: الأبيض للخلفيات الغامقة والملوّن للفاتحة. أيقونة التبويب في `app/icon.svg`.
- استخدم ألوان الثيم فقط في الشاشات (`bg-surface` و`text-ink` و`border-line`) حتى تعمل في الوضعين تلقائيًا.
- الحركات المشتركة في `app/globals.css`، وتتوقف لمن يفعّل تقليل الحركة في جهازه.

## التقسيم

```
app/                    المسارات فقط
features/<name>/        كل ميزة لوحدها
  <name>.dto.ts         Zod: كل ما يُرسل للباك اند
  <name>.model.ts       Zod: قراءة رد الباك اند
  <name>.service.ts     class ترث من BaseService أو CrudService
  <name>.hooks.ts       React Query
  *-page.tsx            الشاشة ومكوناتها
shared/api/             HttpClient وBaseService وDTO
shared/ui/              مكونات الواجهة المشتركة
```

الاتجاه دائمًا: `page → hook → service → HttpClient`.

## القواعد

1. `HttpClient` لا يقبل إلا `Dto`، و`Dto` لا يُنشأ إلا من `toDto(schema, input)`. إرسال بيانات بدون Zod خطأ TypeScript.
2. كل كتابة تمر عبر `useApiMutation`: تمنع الإرسال المزدوج، ولا تعيد المحاولة تلقائيًا، وتحدّث الشاشات المرتبطة.
3. المبالغ تُجمع وتُقارن بالسنت، ولا تُجمع عملتان معًا.

## عقد الباك اند (api-wsa-pay)

- أنواع الحركات: `add` إيداع من الإدارة، `deposit` طلب إيداع من العضو، `withdraw`، `transfer`. الحالات: `pending` و`approved`.
- `/api/setting` هو حسابات الشركة البنكية، و`active` يعني منشور للأعضاء. لا تستخدم `/api/bank-account` من لوحة الإدارة لأنه يربط الحساب بعضو.
- `/api/members/index` صفحته ثابتة على 10 ولا يدعم البحث، فالبحث يتم في المتصفح.
- التحويل يُسجل مرة واحدة تحت المرسل، والمستلم يظهر من `to_user_id`.
- أخطاء المحافظ في `error`، وبقية الأخطاء في `message`.

## إضافة ميزة جديدة

مثال: الرسوم Fees، لو الباك اند يوفر `/api/fee/index` وبقية عمليات CRUD.

```ts
// features/fees/fee.service.ts
class FeeService extends CrudService<Fee, typeof feeDto, typeof feeDto> {
  protected readonly basePath = "/api/fee";
  protected readonly model = feeModel;
  protected readonly createDto = feeDto;
  protected readonly updateDto = feeDto;
}
export const feeService = new FeeService(httpClient);

// features/fees/fee.hooks.ts
export const useFees = (view: { page: number; deleted: boolean }) =>
  useCrud(feeService, ["fees"], view);
```

بعدها: صفحة في `features/fees/fees-page.tsx` باستخدام `CrudPanel`، ومسار في `app/admin/fees/page.tsx`، وسطر في `navigation`. أقرب مثال كامل: `features/bank-accounts`.

## ناقص من الباك اند

| الشاشة               | المطلوب                                                   |
| -------------------- | --------------------------------------------------------- |
| Audit log            | endpoint لقراءة جدول `activity_log` الموجود بالفعل        |
| Bank reconciliation  | جدول وendpoint لحفظ المطابقات                             |
| Admin access         | فحص الصلاحيات فعليًا، وإرجاع دور المدير في `AdminResource` |
| Bank instructions    | عمود `currency`                                           |
| Currency access      | تعطيل عملة لعضو                                           |
| تسجيل الإيداع والسحب | عمودان للمرجع البنكي وتاريخ التأكيد، ومنع تكرار المرجع    |

حاليًا يُحفظ المرجع والتاريخ داخل `description` بالشكل `Ref: … | Confirmed: … | …`.
