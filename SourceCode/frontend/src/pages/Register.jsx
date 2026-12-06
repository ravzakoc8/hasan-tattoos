/* =====================================================================
   KAYIT — Figma: Frame 22
   Alan sırası Figma'daki gibi: e-posta, kullanıcı adı, şifre, telefon.
   Kayıttan sadece müşteri olunur; admin hesabı önceden tanımlı.
   ===================================================================== */
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../i18n/LanguageContext.jsx";
import LanguageSwitch from "../components/LanguageSwitch.jsx";

export default function Register() {
  const { register } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");

  // Dört alanı tek bir nesnede tutuyoruz
  const [form, setForm] = useState({ email: "", username: "", password: "", phone: "" });
  const [error, setError] = useState("");
  const change = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  // async: Firebase'in ve backend'in cevabını bekliyoruz (await)
  async function handleSubmit(e) {
    e.preventDefault();
    const validEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
    const result = validEmail ? await register(form) : { ok: false };
    // Sebep biliniyorsa parantez içinde gösterilsin (ör. auth/invalid-email)
    if (!result.ok) { setError(result.message ? `${t("signup.error")} (${result.message})` : t("signup.error")); return; }
    navigate(next || "/");
  }

  return (
    <main className="auth-page">
      <Link className="auth-corner" style={{ left: 24 }} to="/">← Hasan Tattoos</Link>
      <div className="auth-corner" style={{ right: 24 }}><LanguageSwitch fontSize={18} /></div>

      <form className="auth-box" onSubmit={handleSubmit} noValidate>
        <h1 className="auth-title">{t("signup.title")}</h1>
        <input type="email" autoComplete="email" aria-label="E-mail" placeholder={t("login.email")} value={form.email} onChange={change("email")} />
        <input type="text" autoComplete="username" aria-label="Username" placeholder={t("signup.username")} value={form.username} onChange={change("username")} />
        <input type="password" autoComplete="new-password" aria-label="Password" placeholder={t("login.password")} value={form.password} onChange={change("password")} />
        <input type="tel" autoComplete="tel" aria-label="Phone" placeholder={t("signup.phone")} value={form.phone} onChange={change("phone")} />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button type="submit" className="auth-submit">{t("signup.button")}</button>
        <p className="auth-switch">
          {t("signup.haveAccount")}{" "}
          <Link to={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}>{t("signup.loginLink")}</Link>
        </p>
      </form>
    </main>
  );
}
