"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "../../i18n/LanguageProvider";
import { registerUser } from "../../lib/auth";
import AuthShell from "../AuthShell";

const countryCodes = [
  { code: "20", iso: "eg", name: "Egypt" },
  { code: "966", iso: "sa", name: "Saudi Arabia" },
  { code: "971", iso: "ae", name: "UAE" },
  { code: "965", iso: "kw", name: "Kuwait" },
  { code: "1", iso: "us", name: "USA" },
].sort((a, b) => a.name.localeCompare(b.name));

function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (pw.length >= 12) score++;
  return score; // 0..4
}

const EyeIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);
const EyeOffIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.542-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
  </svg>
);

const inputStyle =
  "w-full p-3.5 border-[1.5px] border-line rounded-2xl bg-[#FDFBFA] text-ink placeholder:text-[#B9AFB2] focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary-tint transition-all";
const labelStyle = "block text-[13px] font-extrabold text-ink mb-1.5";

export default function Register() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [showPass, setShowPass] = useState(false);
  const [showConfirmPass, setShowConfirmPass] = useState(false);
  const [password, setPassword] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    password_confirmation: "",
    mobile: "",
    mobile_country_code: "20",
    gender: "male",
  });

  const handleChange = (e) => {
    let { name, value } = e.target;
    if (name === "mobile") value = value.replace(/[^0-9]/g, "").replace(/^0+/, "");
    if (name === "password") setPassword(value);
    setFormData({ ...formData, [name]: value });
    setFieldErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const validate = () => {
    const errs = {};
    if (formData.name.trim().length < 2) errs.name = t("auth.errors.nameShort");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      errs.email = t("auth.errors.invalidEmail");
    if (formData.mobile.length < 8) errs.mobile = t("auth.errors.invalidMobile");
    if (formData.password.length < 8)
      errs.password = t("auth.errors.shortPassword");
    if (formData.password !== formData.password_confirmation)
      errs.password_confirmation = t("auth.register.passwordsNoMatch");
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!validate()) return;
    setLoading(true);
    try {
      await registerUser(formData);
      router.push("/verify");
    } catch (err) {
      setError(t(`auth.errors.${err.message}`) || t("auth.register.registrationFailed"));
    } finally {
      setLoading(false);
    }
  };

  const strength = passwordStrength(password);
  const errText = (k) =>
    fieldErrors[k] ? (
      <p className="text-red-500 text-xs font-bold mt-1.5">{fieldErrors[k]}</p>
    ) : null;

  return (
    <AuthShell>
      <div className={lang === "ar" ? "text-right" : "text-left"}>
        <h2 className="font-display text-3xl font-extrabold text-ink">
          {t("auth.register.title")}
        </h2>
        <p className="text-[#8A8285] text-sm mt-1.5 mb-7">
          {t("auth.register.subtitle")}
        </p>

        {error && (
          <div className="mb-5 p-3.5 bg-red-50 text-red-600 text-sm rounded-2xl border border-red-100 text-center font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label className={labelStyle}>{t("auth.register.fullName")}</label>
            <input name="name" type="text" onChange={handleChange} className={inputStyle} placeholder={t("auth.register.fullNamePlaceholder")} required />
            {errText("name")}
          </div>
          <div>
            <label className={labelStyle}>{t("auth.register.emailAddress")}</label>
            <input name="email" type="email" onChange={handleChange} className={inputStyle} placeholder={t("auth.register.emailPlaceholder")} required />
            {errText("email")}
          </div>
          <div className="grid grid-cols-12 gap-3">
            <div className="col-span-5">
              <label className={labelStyle}>{t("auth.register.country")}</label>
              <select
                name="mobile_country_code"
                value={formData.mobile_country_code}
                onChange={handleChange}
                className={`${inputStyle} pl-10 appearance-none`}
                style={{
                  backgroundImage: `url(https://flagcdn.com/w20/${countryCodes.find((c) => c.code === formData.mobile_country_code)?.iso}.png)`,
                  backgroundRepeat: "no-repeat",
                  backgroundPosition: "12px center",
                  backgroundSize: "22px auto",
                }}
              >
                {countryCodes.map((c) => (
                  <option key={c.iso} value={c.code}>+{c.code}</option>
                ))}
              </select>
            </div>
            <div className="col-span-7">
              <label className={labelStyle}>{t("auth.register.mobile")}</label>
              <input name="mobile" type="tel" inputMode="numeric" value={formData.mobile} onChange={handleChange} className={inputStyle} placeholder="10xxxxxxxx" required />
              {errText("mobile")}
            </div>
          </div>
          <div>
            <label className={labelStyle}>{t("auth.register.gender")}</label>
            <div className="grid grid-cols-2 gap-3">
              {["male", "female"].map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => setFormData({ ...formData, gender: g })}
                  className={`p-3.5 rounded-2xl border-[1.5px] font-extrabold text-sm transition-all ${
                    formData.gender === g
                      ? "border-sage bg-sage-tint text-sage-deep"
                      : "border-line text-[#B9AFB2] hover:border-sage/50"
                  }`}
                >
                  {t(`auth.register.${g}`)}
                </button>
              ))}
            </div>
          </div>
          <div className="relative">
            <label className={labelStyle}>{t("auth.register.password")}</label>
            <input name="password" type={showPass ? "text" : "password"} onChange={handleChange} className={inputStyle} placeholder="••••••••" required />
            <button type="button" onClick={() => setShowPass(!showPass)} className={"absolute top-10 text-[#B9AFB2] hover:text-primary " + (lang === "ar" ? "left-4" : "right-4")}>
              {showPass ? <EyeOffIcon /> : <EyeIcon />}
            </button>
            {password.length > 0 && (
              <>
                <div className="flex gap-1.5 mt-2.5">
                  {[0, 1, 2, 3].map((i) => (
                    <span key={i} className={`h-1.5 flex-1 rounded-full ${i < strength ? (strength <= 1 ? "bg-red-400" : strength === 2 ? "bg-sun" : "bg-sage") : "bg-line"}`} />
                  ))}
                </div>
                <p className="text-[11.5px] text-[#8A8285] mt-1.5">
                  {t(`auth.register.strength${strength}`)}
                </p>
              </>
            )}
            {errText("password")}
          </div>
          <div className="relative">
            <label className={labelStyle}>{t("auth.register.confirmPassword")}</label>
            <input name="password_confirmation" type={showConfirmPass ? "text" : "password"} onChange={handleChange} className={inputStyle} placeholder="••••••••" required />
            <button type="button" onClick={() => setShowConfirmPass(!showConfirmPass)} className={"absolute top-10 text-[#B9AFB2] hover:text-primary " + (lang === "ar" ? "left-4" : "right-4")}>
              {showConfirmPass ? <EyeOffIcon /> : <EyeIcon />}
            </button>
            {errText("password_confirmation")}
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 font-display text-lg font-bold rounded-2xl text-white shadow-[0_10px_22px_-8px_rgba(192,139,132,0.6)] transition-all ${loading ? "bg-primary-tint text-primary-deep" : "bg-primary hover:bg-primary-deep"}`}
          >
            {loading ? t("auth.register.processing") : t("auth.register.register")}
          </button>
        </form>

        <p className="mt-6 text-center text-[#8A8285] text-sm font-semibold">
          {t("auth.register.haveAccount")}{" "}
          <Link href="/login" className="text-primary font-extrabold hover:underline">
            {t("auth.register.login")}
          </Link>
        </p>
        <p className="mt-3 text-center text-[11.5px] text-[#B9AFB2]">
          {t("auth.register.terms")}
        </p>
      </div>
    </AuthShell>
  );
}
