/* =====================================================================
   VERİ KATMANI (DataContext)
   ---------------------------------------------------------------------
   Sitedeki bütün veriler burada:
     flashes  → flash tasarımlar (ÜRÜNLER) ve stok adetleri
     orders   → siparişler (müşterinin geçmiş alışverişleri)
     threads  → mesajlaşmalar (ürün soruları dahil)
     work     → My Work fotoğrafları
     content  → admin'in düzenlediği yazılar (başlık, About...)

   Veriler Spring Boot API'sinden geliyor, PostgreSQL'de tutuluyor.
   Sayfalar sadece buradaki fonksiyonları (createOrder, changeStock,
   sendMessage...) çağırıyor; backend'e nasıl istek atıldığını bilmiyor.

   Herkese açık veriler (ürünler, My Work, yazılar) sayfa açılınca gelir.
   Siparişler ve mesajlar giriş yapan kişiye göre gelir:
     müşteri → sadece kendi siparişleri ve kendi konuşması
     admin   → bütün siparişler ve bütün konuşmalar
   Yeni mesaj ve siparişler için 15 saniyede bir yeniden sorulur.

   SİPARİŞ DURUMLARI:
     waiting    → müşteri gönderdi, admin fiyat bekliyor
     price_sent → admin fiyat gönderdi, müşteri cevap bekliyor
     whatsapp   → müşteri kabul etti, WhatsApp'ta konuşuluyor
     booked     → admin onayladı, randevu takvimde (stok 1 azalır)
     completed  → dövme yapıldı
     cancelled  → reddedildi ya da anlaşılamadı
   ===================================================================== */
import { createContext, useContext, useEffect, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "./AuthContext.jsx";

const REFRESH_MS = 15000;

// Backend saati "14:00:00" gönderiyor; ekranda "14:00" görünsün
function fixOrder(o) {
  return o.appt ? { ...o, appt: { ...o.appt, time: o.appt.time?.slice(0, 5) } } : o;
}

// Bir hata olursa kullanıcıya backend'in mesajını göster
function showError(e) {
  window.alert(e.message || "Something went wrong");
}

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const { user } = useAuth();
  const [flashes, setFlashes] = useState([]);
  const [orders, setOrders] = useState([]);
  const [threads, setThreads] = useState([]);
  const [work, setWork] = useState([]);
  const [content, setContentState] = useState({ en: {}, tr: {}, all: {} });

  const isAdmin = user?.role === "admin";

  // ---------- Herkese açık veriler ----------
  async function loadFlashes() { setFlashes(await api("/api/flashes")); }

  useEffect(() => {
    loadFlashes().catch(() => {});
    api("/api/work").then(setWork).catch(() => {});
    api("/api/content").then(setContentState).catch(() => {});
  }, []);

  // ---------- Giriş yapan kişiye özel veriler ----------
  async function loadPrivate() {
    if (!user) { setOrders([]); setThreads([]); return; }
    if (isAdmin) {
      const [o, th] = await Promise.all([api("/api/admin/orders"), api("/api/admin/messages")]);
      setOrders(o.map(fixOrder));
      setThreads(th);
    } else {
      const [o, th] = await Promise.all([api("/api/orders/my"), api("/api/messages/my")]);
      setOrders(o.map(fixOrder));
      setThreads([th]);
    }
  }

  // Giriş/çıkış olunca yükle, sonra belirli aralıklarla yenile
  useEffect(() => {
    loadPrivate().catch(() => {});
    if (!user) return;
    const timer = setInterval(() => {
      loadPrivate().catch(() => {});
      loadFlashes().catch(() => {});
    }, REFRESH_MS);
    return () => clearInterval(timer);    // çıkış yapılınca zamanlayıcıyı durdur
  }, [user]);

  // Listede bir öğeyi yenisiyle değiştir
  const replaceIn = (setList, item) => setList((list) => list.map((x) => (x.id === item.id ? item : x)));

  // ================= ÜRÜNLER (flash tasarımlar) =================
  const getFlash = (id) => flashes.find((f) => f.id === Number(id));

  async function addFlash({ name, img, stock }) {
    try {
      const created = await api("/api/admin/flashes", { method: "POST", body: { name, img, stock: Number(stock) } });
      setFlashes((list) => [created, ...list]);
    } catch (e) { showError(e); }
  }

  // Stok adedini değiştir (−1 / +1). Backend 0'ın altına inmesine izin vermez.
  async function changeStock(id, delta) {
    try {
      replaceIn(setFlashes, await api(`/api/admin/flashes/${id}/stock`, { method: "PATCH", body: { delta } }));
    } catch (e) { showError(e); }
  }

  // Siparişi ya da sorusu olan ürün silinemez (backend engeller)
  async function removeFlash(id) {
    try {
      await api(`/api/admin/flashes/${id}`, { method: "DELETE" });
      setFlashes((list) => list.filter((f) => f.id !== id));
    } catch (e) { showError(e); }
  }

  // ================= SİPARİŞLER =================
  const getOrder = (id) => orders.find((o) => o.id === Number(id));
  const ordersOf = (email) => orders.filter((o) => o.email === email);

  // Müşteri sipariş verir. Hata olursa sayfa göstersin diye fırlatıyoruz.
  async function createOrder(data) {
    const created = await api("/api/orders", {
      method: "POST",
      body: {
        customerName: data.customer,
        phone: data.phone,
        type: data.type,
        flashId: data.flashId,
        idea: data.idea,
        refImage: data.refImage,
        size: data.size,
        placement: data.placement,
        style: data.style,
        date: data.date || null,
        notes: data.notes
      }
    });
    setOrders((list) => [fixOrder(created), ...list]);
    return created;
  }

  // Sayfalar "durumu şu yap" diyor; burada doğru backend adresine çeviriyoruz
  async function updateOrder(id, changes) {
    let path, body;
    switch (changes.status) {
      case "price_sent":   // admin fiyat gönderdi
        path = `/api/admin/orders/${id}/price`;
        body = { price: changes.price, note: changes.priceNote };
        break;
      case "whatsapp":     // müşteri fiyatı kabul etti
        path = `/api/orders/${id}/accept`;
        break;
      case "booked":       // admin randevuyu takvime ekledi
        path = `/api/admin/orders/${id}/book`;
        body = changes.appt;
        break;
      case "completed":    // dövme yapıldı
        path = `/api/admin/orders/${id}/complete`;
        break;
      case "cancelled":    // müşteri reddetti ya da admin iptal etti
        path = isAdmin ? `/api/admin/orders/${id}/cancel` : `/api/orders/${id}/decline`;
        body = isAdmin ? { reason: changes.reason } : undefined;
        break;
      default:
        return;
    }
    try {
      replaceIn(setOrders, fixOrder(await api(path, { method: "PATCH", body })));
      // Randevu verilince flash stoğu backend'de 1 azaldı; listeyi yenile
      if (changes.status === "booked") await loadFlashes();
    } catch (e) { showError(e); }
  }

  // ================= MESAJLAR (ürün soruları dahil) =================
  // Her müşterinin admin'le tek bir konuşması (thread) var; kimliği e-postası.
  async function sendMessage({ customerEmail, from, text, flashId }) {
    try {
      if (from === "customer") {
        const th = await api("/api/messages", { method: "POST", body: { text, flashId: flashId || null } });
        setThreads([th]);
      } else {
        const current = threads.find((th) => th.customerEmail === customerEmail);
        if (!current) return;
        const th = await api(`/api/admin/messages/${current.customerId}`, { method: "POST", body: { text } });
        // Yeni mesaj gelen konuşma listenin en üstüne çıksın
        setThreads((list) => [th, ...list.filter((x) => x.id !== th.id)]);
      }
    } catch (e) { showError(e); }
  }

  // Konuşma açılınca okundu say (ekranda hemen, backend'de arkadan)
  function markRead(threadId, who) {
    const th = threads.find((x) => x.id === threadId);
    if (!th) return;
    setThreads((list) => list.map((x) => (x.id === threadId ? { ...x, [who === "admin" ? "unreadAdmin" : "unreadCustomer"]: false } : x)));
    const path = who === "admin" ? `/api/admin/messages/${th.customerId}/read` : "/api/messages/my/read";
    api(path, { method: "PATCH" }).catch(() => {});
  }

  // ================= MY WORK FOTOĞRAFLARI =================
  async function addWork(src) {
    try {
      const created = await api("/api/admin/work", { method: "POST", body: { src } });
      setWork((list) => [created, ...list]);
    } catch (e) { showError(e); }
  }

  async function removeWork(id) {
    try {
      await api(`/api/admin/work/${id}`, { method: "DELETE" });
      setWork((list) => list.filter((w) => w.id !== id));
    } catch (e) { showError(e); }
  }

  // ================= ADMİN'İN DÜZENLEDİĞİ YAZILAR =================
  // lang: "en", "tr" ya da "all" (iki dilde de aynı olanlar: telefon, e-posta, fotoğraf)
  async function setContent(lang, key, value) {
    try {
      setContentState(await api("/api/admin/content", { method: "PUT", body: { lang, key, value } }));
    } catch (e) { showError(e); }
  }

  const value = {
    flashes, getFlash, addFlash, changeStock, removeFlash,
    orders, getOrder, ordersOf, createOrder, updateOrder,
    threads, sendMessage, markRead,
    work, addWork, removeWork,
    content, setContent
  };
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  return useContext(DataContext);
}
