/* =====================================================================
   BACKEND'E İSTEK ATAN YARDIMCI FONKSİYON
   ---------------------------------------------------------------------
   Bütün sayfalar backend'le bu fonksiyon üzerinden konuşur.
   - Adresin başına backend'in adresini ekler (http://localhost:8080)
   - Giriş yapılmışsa Firebase token'ını "Authorization" başlığına koyar
   - Gönderilen veriyi JSON'a çevirir, gelen cevabı JSON'dan okur
   - Hata gelirse (400, 403, 404, 500...) backend'in mesajıyla hata fırlatır
   ===================================================================== */
import { auth } from "./firebase.js";

// Yayına alınınca bu adres .env dosyasından değiştirilebilir
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8080";

export async function api(path, { method = "GET", body } = {}) {
  const headers = {};
  if (body !== undefined) headers["Content-Type"] = "application/json";

  // Giriş yapan kişinin token'ı (Firebase süresi dolunca kendisi yeniler)
  const firebaseUser = auth.currentUser;
  if (firebaseUser) headers.Authorization = `Bearer ${await firebaseUser.getIdToken()}`;

  const res = await fetch(API_URL + path, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined
  });

  if (!res.ok) {
    // Backend'in GlobalExceptionHandler'ı { status, message } gönderiyor
    let message = `Error ${res.status}`;
    try { message = (await res.json()).message || message; } catch { /* cevap boş olabilir */ }
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }

  // 204 No Content gibi boş cevaplarda okunacak bir şey yok
  const text = await res.text();
  return text ? JSON.parse(text) : null;
}
