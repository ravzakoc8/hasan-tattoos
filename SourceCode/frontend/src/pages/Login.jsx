/* =====================================================================
   GİRİŞ — Figma: Frame 21
   Giriş yapınca "next" adresine dönülür (ör. Book now'dan geldiyse /order).
   Admin e-postasıyla girilirse admin paneline gidilir.
   ===================================================================== */
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useLanguage } from "../i18n/LanguageContext.jsx";
import LanguageSwitch from "../components/LanguageSwitch.jsx";

export default function Login() {
  const { login } = useAuth();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next");

  // Form alanları state'te: her tuşa basışta güncellenir
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  // async: Firebase'in ve backend'in cevabını bekliyoruz (await)
  async function handleSubmit(e) {
    e.preventDefault();
    const result = await login(email, password);
    // Şifre yanlışsa normal hata yazısı; backend'e ulaşılamadıysa sebebi de yazılsın
    if (!result.ok) { setError(result.message ? `${t("login.error")} (${result.message})` : t("login.error")); return; }
    if (result.user.role === "admin") navigate(next?.startsWith("/admin") ? next : "/admin/orders");
    else navigate(next || "/");
  }

  return (
    <main className="auth-page">
      <Link className="auth-corner" style={{ left: 24 }} to="/">← Hasan Tattoos</Link>
      <div className="auth-corner" style={{ right: 24 }}><LanguageSwitch fontSize={18} /></div>

      <form className="auth-box" onSubmit={handleSubmit} noValidate>
        <h1 className="auth-title">{t("login.title")}</h1>
        <input type="email" autoComplete="email" aria-label="E-mail" placeholder={t("login.email")}
          value={email} onChange={(e) => setEmail(e.target.value)} />
        <input type="password" autoComplete="current-password" aria-label="Password" placeholder={t("login.password")}
          value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p className="auth-error" role="alert">{error}</p>}
        <button type="submit" className="auth-submit">{t("login.button")}</button>
        <p className="auth-switch">
          {t("login.noAccount")}{" "}
          {/* "next" bilgisi kayıt sayfasına da taşınsın */}
          <Link to={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`}>{t("login.signupLink")}</Link>
        </p>
      </form>
    </main>
  );
}
