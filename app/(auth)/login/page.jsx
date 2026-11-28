"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLanguage } from "../../i18n/LanguageProvider";
import { loginUser } from "../../lib/auth";
import AuthShell from "../AuthShell";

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
  "w-full p-4 border-[1.5px] border-line rounded-2xl bg-[#FDFBFA] text-ink placeholder:text-[#B9AFB2] focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary-tint transition-all";

export default function Login() {
  const router = useRouter();
  const { lang, t } = useLanguage();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await loginUser(formData.email, formData.password);
      router.push(result.needsVerify ? "/verify" : "/dashboard");
    } catch (err) {
      setError(t(`auth.errors.${err.message}`) || t("auth.login.invalidCredentials"));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell>
      <div className={lang === "ar" ? "text-right" : "text-left"}>
        <h2 className="font-display text-3xl font-extrabold text-ink">
          {t("auth.login.welcomeBack")}
        </h2>
        <p className="text-[#8A8285] text-sm mt-1.5 mb-8">
          {t("auth.login.subtitle")}
        </p>

        {error && (
          <div className="mb-5 p-3.5 bg-red-50 text-red-600 text-sm rounded-2xl border border-red-100 text-center font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[13px] font-extrabold text-ink mb-1.5">
              {t("auth.login.emailAddress")}
            </label>
            <input name="email" type="email" placeholder={t("auth.login.emailPlaceholder")} onChange={handleChange} className={inputStyle} required />
          </div>

          <div className="relative">
            <label className="block text-[13px] font-extrabold text-ink mb-1.5">
              {t("auth.login.password")}
            </label>
            <input name="password" type={showPass ? "text" : "password"} placeholder="••••••••" onChange={handleChange} className={inputStyle} required />
            <button type="button" onClick={() => setShowPass(!showPass)} className={"absolute top-[46px] text-[#B9AFB2] hover:text-primary transition-colors " + (lang === "ar" ? "left-4" : "right-4")}>
              {showPass ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-4 font-display text-lg font-bold rounded-2xl text-white shadow-[0_10px_22px_-8px_rgba(192,139,132,0.6)] transition-all ${loading ? "bg-primary-tint text-primary-deep" : "bg-primary hover:bg-primary-deep"}`}
          >
            {loading ? t("auth.login.loggingIn") : t("auth.login.login")}
          </button>
        </form>

        <p className="mt-8 text-center text-[#8A8285] text-sm font-semibold">
          {t("auth.login.noAccount")}{" "}
          <Link href="/register" className="text-primary font-extrabold hover:underline">
            {t("auth.login.createAccount")}
          </Link>
        </p>
      </div>
    </AuthShell>
  );
}
