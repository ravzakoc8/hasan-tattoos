/* =====================================================================
   GİRİŞ DURUMU (AuthContext) — GEÇİCİ SÜRÜM
   ---------------------------------------------------------------------
   Kim giriş yaptı, rolü ne (customer / admin)? Bu bilgi bütün sayfalarda
   lazım olduğu için Context ile paylaşıyoruz.

   ŞU AN: Bilgiler tarayıcının localStorage'ında tutuluyor, şifre kontrol
   edilmiyor. localStorage tarayıcı kapansa da silinmediği için "aynı
   cihazdan giren hep hatırlanır" kuralı sağlanıyor.

   BACKEND ADIMINDA: login() ve register() Firebase Authentication'a
   bağlanacak. Firebase şifreyi kontrol edip bir token verecek, Spring Boot
   da her istekte bu token'a bakıp kişinin müşteri mi admin mi olduğunu
   anlayacak. Sayfalar yine aynı useAuth() fonksiyonunu kullanacak.
   ===================================================================== */
import { createContext, useContext, useState } from "react";

// Admin hesabı ileride veritabanında tanımlı olacak; şimdilik test için bu e-posta
export const DEMO_ADMIN_EMAIL = "admin@hasantattoos.com";

const AuthContext = createContext(null);

function readSaved() {
  try { return JSON.parse(localStorage.getItem("session")); } catch { return null; }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSaved);   // { email, username, phone, role }

  function save(u) {
    localStorage.setItem("session", JSON.stringify(u));
    setUser(u);
  }

  // Giriş: admin e-postasıysa admin, değilse müşteri
  function login(email, password) {
    if (!email || !password) return { ok: false };
    const isAdmin = email.trim().toLowerCase() === DEMO_ADMIN_EMAIL;
    // Daha önce bu e-postayla kayıt olunduysa kullanıcı adı ve telefonu oradan al
    const known = JSON.parse(localStorage.getItem("users") || "{}")[email.trim().toLowerCase()];
    const u = known && !isAdmin
      ? known
      : { email: email.trim(), username: isAdmin ? "hasan" : email.split("@")[0], role: isAdmin ? "admin" : "customer" };
    save(u);
    return { ok: true, user: u };
  }

  // Kayıt: sadece müşteri olunabilir (admin hesabı önceden tanımlı)
  function register({ email, username, password, phone }) {
    if (!email || !username || !phone || !password || password.length < 6) return { ok: false };
    const u = { email: email.trim(), username: username.trim(), phone: phone.trim(), role: "customer" };
    const users = JSON.parse(localStorage.getItem("users") || "{}");
    users[u.email.toLowerCase()] = u;
    localStorage.setItem("users", JSON.stringify(users));
    save(u);
    return { ok: true, user: u };
  }

  function logout() {
    localStorage.removeItem("session");
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
