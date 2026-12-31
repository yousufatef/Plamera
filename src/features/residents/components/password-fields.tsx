import { MAX_PASSWORD_LENGTH, MIN_PASSWORD_LENGTH } from "../account-schema";

export function NewPasswordField() {
  return (
    <label className="block font-semibold">كلمة المرور الجديدة
      <input className="ui-field mt-1" name="password" type="password" autoComplete="new-password" dir="ltr"
        minLength={MIN_PASSWORD_LENGTH} maxLength={MAX_PASSWORD_LENGTH} required />
      <span className="mt-1 block text-sm font-normal text-muted-foreground">١٢ حرفًا على الأقل.</span>
    </label>
  );
}

export function RegistrationFields() {
  return (
    <>
      <label className="block font-semibold">الاسم الكامل
        <input name="name" className="ui-field mt-1" autoComplete="name" minLength={3} maxLength={100} required />
      </label>
      <label className="block font-semibold">رقم الموبايل للتواصل (اختياري)
        <input name="contactPhone" className="ui-field mt-1" type="tel" autoComplete="tel" maxLength={25} dir="ltr" />
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input name="privacy" className="mt-1" type="checkbox" required />
        أوافق على استخدام بيانات الحساب لإدارة دخولي وخدمات الحي ومراجعة إثبات السكن.
      </label>
    </>
  );
}
