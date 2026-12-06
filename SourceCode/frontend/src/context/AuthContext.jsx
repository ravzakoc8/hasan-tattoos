/* =====================================================================
   GİRİŞ DURUMU (AuthContext)
   ---------------------------------------------------------------------
   Kim giriş yaptı, rolü ne (customer / admin)? Bu bilgi bütün sayfalarda
   lazım olduğu için Context ile paylaşıyoruz.

   Nasıl çalışıyor?
   1) Şifre kontrolünü Firebase Authentication yapar.
   2) Giriş başarılıysa backend'e GET /api/auth/me isteği atılır.
      Backend Firebase token'ını doğrular ve kişinin bilgilerini
      (kullanıcı adı, telefon, rol) PostgreSQL'den döndürür.
   3) Kayıtta önce Firebase'de hesap açılır, sonra kullanıcı adı ve
      telefon POST /api/auth/register ile veritabanına kaydedilir.

   Firebase oturumu tarayıcıda sakladığı için aynı cihazdan giren kişi
   hatırlanır ("beni hatırla" kuralı).
   ===================================================================== */
import { createContext, useContext, useEffect, useRef, useState } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut
} from "firebase/auth";
import { auth } from "../firebase.js";
import { api } from "../api.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);      // { id, email, username, phone, role }
  const [ready, setReady] = useState(false);   // Firebase oturumu kontrol edildi mi?
  // Kayıt sırasında Firebase "giriş yapıldı" der ama veritabanı kaydı henüz yoktur;
  // o arada /me isteği atılmasın diye bu bayrağı kullanıyoruz.
  const registering = useRef(false);

  // Sayfa açılınca ve giriş/çıkış olunca Firebase bize haber verir
  useEffect(() => {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) { setUser(null); setReady(true); return; }
      if (registering.current) return;
      try {
        setUser(await api("/api/auth/me"));
      } catch {
        // Backend kapalıysa ya da kayıt yarım kaldıysa giriş yapılmamış say
        setUser(null);
      }
      setReady(true);
    });
  }, []);

  // Giriş: e-posta + şifre
  async function login(email, password) {
    if (!email || !password) return { ok: false };
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      const me = await api("/api/auth/me");
      setUser(me);
      return { ok: true, user: me };
    } catch (e) {
      await signOut(auth).catch(() => {});
      // Firebase hatası (ör. yanlış şifre) "code" taşır; backend hatası "status" taşır
      return { ok: false, code: e.code, message: e.code ? null : e.message };
    }
  }

  // Kayıt: sadece müşteri olunabilir (admin hesabı Firebase'de önceden açıldı)
  async function register({ email, username, password, phone }) {
    if (!email || !username || !phone || !password || password.length < 6) return { ok: false };
    registering.current = true;
    try {
      try {
        await createUserWithEmailAndPassword(auth, email.trim(), password);
      } catch (e) {
        // Önceki denemede Firebase hesabı açılmış ama veritabanı kaydı yarım kalmış olabilir:
        // o zaman aynı e-posta ve şifreyle giriş yapıp kaydı tamamlıyoruz.
        if (e.code !== "auth/email-already-in-use") throw e;
        await signInWithEmailAndPassword(auth, email.trim(), password);
      }
      const me = await api("/api/auth/register", {
        method: "POST",
        body: { username: username.trim(), phone: phone.trim() }
      });
      setUser(me);
      return { ok: true, user: me };
    } catch (e) {
      await signOut(auth).catch(() => {});
      // Firebase hatası "code" taşır (ör. auth/weak-password), backend hatası "message" taşır
      return { ok: false, code: e.code, message: e.code || e.message };
    } finally {
      registering.current = false;
    }
  }

  async function logout() {
    await signOut(auth);
    setUser(null);
  }

  // Firebase oturumu kontrol edilene kadar sayfayı gösterme; yoksa giriş
  // yapmış kişi bir an için login sayfasına yönlendirilirdi.
  if (!ready) return null;

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
