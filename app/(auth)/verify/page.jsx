"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useLanguage } from "../../i18n/LanguageProvider";
import { verifyEmail, resendCode, getPending } from "../../lib/auth";
import AuthShell from "../AuthShell";

export default function Verify() {
  const router = useRouter();
  const { t } = useLanguage();
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [devCode, setDevCode] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("token")) {
      router.push("/register");
      return;
    }
    const pending = getPending();
    if (pending?.code) setDevCode(pending.code);
  }, [router]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      await verifyEmail(code);
      router.push("/dashboard");
    } catch (err) {
      setError(t(`auth.errors.${err.message}`) || t("auth.verify.invalidCode"));
    } finally {
      setLoading(false);
    }
  };

  const handleResend = () => {
    try {
      const { devCode: newCode } = resendCode();
      setDevCode(newCode);
      setError("");
    } catch {
      router.push("/register");
    }
  };

  return (
    <AuthShell>
      <div className="text-center flex flex-col justify-center min-h-[420px]">
        <h2 className="font-display text-3xl font-extrabold text-ink">
          {t("auth.verify.title")}
        </h2>
        <p className="text-[#8A8285] text-sm mt-2 mb-8">
          {t("auth.verify.subtitle")}
        </p>

        {devCode && (
          <div className="mb-6 p-4 bg-sage-tint border border-sage/40 rounded-2xl">
            <p className="text-sage-deep text-xs font-bold mb-1">
              {t("auth.verify.demoNotice")}
            </p>
            <p className="font-display text-2xl font-extrabold tracking-[0.3em] text-ink">
              {devCode}
            </p>
          </div>
        )}

        {error && (
          <div className="mb-5 p-3.5 bg-red-50 text-red-600 text-sm rounded-2xl border border-red-100 font-bold">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <input
            type="text"
            inputMode="numeric"
            value={code}
            placeholder="——————"
            onChange={(e) => setCode(e.target.value.replace(/[^0-9]/g, ""))}
            className="w-full mb-6 p-4 border-[1.5px] border-line rounded-2xl bg-[#FDFBFA] text-center text-3xl tracking-[0.5em] font-display font-extrabold text-ink outline-none focus:border-primary focus:ring-4 focus:ring-primary-tint transition-all"
            maxLength={6}
          />
          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className={`w-full py-4 font-display text-lg font-bold rounded-2xl text-white shadow-[0_10px_22px_-8px_rgba(192,139,132,0.6)] transition-all ${loading || code.length !== 6 ? "bg-primary-tint text-primary-deep" : "bg-primary hover:bg-primary-deep"}`}
          >
            {loading ? t("auth.verify.verifying") : t("auth.verify.confirmCode")}
          </button>
        </form>

        <button
          onClick={handleResend}
          className="mt-5 text-sm font-extrabold text-primary hover:underline"
        >
          {t("auth.verify.resend")}
        </button>
      </div>
    </AuthShell>
  );
}
