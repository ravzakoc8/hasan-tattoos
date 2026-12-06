/* =====================================================================
   VERİ KATMANI (DataContext) — GEÇİCİ SÜRÜM
   ---------------------------------------------------------------------
   Sitedeki bütün veriler burada:
     flashes  → flash tasarımlar (ÜRÜNLER) ve stok adetleri
     orders   → siparişler (müşterinin geçmiş alışverişleri)
     threads  → mesajlaşmalar (ürün soruları dahil)
     work     → My Work fotoğrafları
     content  → admin'in düzenlediği yazılar (başlık, About...)

   Veriler React state'inde tutuluyor; her değişiklikte localStorage'a da
   yazılıyor. Böylece aynı tarayıcıda müşteri olarak sipariş verip admin
   olarak girersen siparişi görebiliyorsun.

   BACKEND ADIMINDA: Bu dosyadaki fonksiyonlar (createOrder, changeStock,
   sendMessage...) Spring Boot API'sine istek atacak şekilde değişecek;
   veriler PostgreSQL'de tutulacak. Sayfalar aynı fonksiyonları
   çağırmaya devam edeceği için sayfa kodları değişmeyecek.

   SİPARİŞ DURUMLARI:
     waiting    → müşteri gönderdi, admin fiyat bekliyor
     price_sent → admin fiyat gönderdi, müşteri cevap bekliyor
     whatsapp   → müşteri kabul etti, WhatsApp'ta konuşuluyor
     booked     → admin onayladı, randevu takvimde (stok 1 azalır)
     completed  → dövme yapıldı
     cancelled  → reddedildi ya da anlaşılamadı
   ===================================================================== */
import { createContext, useContext, useEffect, useState } from "react";

// ---------- Başlangıç (örnek) verileri ----------
const DEMO_FLASHES = [
  { id: 1, name: "Crescent Moon", img: "/img/flash-1.jpg", stock: 3, added: "2026-11-12" },
  { id: 2, name: "Single Rose",   img: "/img/flash-2.jpg", stock: 1, added: "2026-11-12" },
  { id: 3, name: "Dagger",        img: "/img/flash-3.jpg", stock: 0, added: "2026-11-02" },
  { id: 4, name: "Rose Stem",     img: "/img/flash-4.jpg", stock: 2, added: "2026-10-28" },
  { id: 5, name: "Old Blade",     img: "/img/flash-5.jpg", stock: 5, added: "2026-10-20" }
];

const DEMO_WORK = [1, 2, 3, 4, 5].map((n) => ({ id: n, src: `/img/work-${n}.jpg` }));

const DEMO_ORDERS = [
  { id: 1044, customer: "Elif A.", email: "elif@example.com", phone: "05XX XXX XX XX", type: "flash", flashId: 1, design: "Crescent Moon", size: "small", placement: "wrist", style: "bw", date: "2026-12-12", notes: "My first tattoo.", status: "waiting", createdAt: "2026-12-06T10:05" },
  { id: 1043, customer: "Mert K.", email: "mert@example.com", phone: "05XX XXX XX XX", type: "custom", design: "Compass with coordinates", size: "medium", placement: "forearm", style: "bw", date: "", notes: "Coordinates of my hometown under it.", status: "waiting", createdAt: "2026-12-06T08:40" },
  { id: 1042, customer: "Selin T.", email: "selin@example.com", phone: "05XX XXX XX XX", type: "flash", flashId: 4, design: "Rose Stem", size: "medium", placement: "upper_arm", style: "bw", date: "2026-12-15", notes: "", price: 2500, priceNote: "About 2 hours.", status: "whatsapp", createdAt: "2026-12-04T19:12" },
  { id: 1039, customer: "Burak S.", email: "burak@example.com", phone: "05XX XXX XX XX", type: "custom", design: "Script on ribs", size: "small", placement: "chest", style: "bw", date: "", notes: "", price: 1800, status: "booked", appt: { date: "2026-12-09", time: "14:00", duration: 2 }, createdAt: "2026-11-30T12:00" },
  { id: 1021, customer: "Ayşe B.", email: "ayse@example.com", phone: "05XX XXX XX XX", type: "flash", flashId: 3, design: "Dagger", size: "medium", placement: "leg", style: "bw", date: "", notes: "", price: 2000, status: "completed", appt: { date: "2026-10-21", time: "13:00", duration: 2 }, createdAt: "2026-10-14T09:00" },
  { id: 1015, customer: "Deniz O.", email: "deniz@example.com", phone: "05XX XXX XX XX", type: "custom", design: "Back piece", size: "large", placement: "back", style: "color", date: "", notes: "", status: "cancelled", reason: "Date didn't fit", createdAt: "2026-10-03T16:30" }
];

const DEMO_THREADS = [
  { id: "alex@example.com", customerEmail: "alex@example.com", customerName: "Alex", unreadAdmin: true, unreadCustomer: false,
    messages: [{ from: "customer", text: "Hi!!!!!", at: "2026-12-05T21:10" }] },
  { id: "roberto@example.com", customerEmail: "roberto@example.com", customerName: "Roberto Carlos", unreadAdmin: false, unreadCustomer: false,
    messages: [{ from: "customer", text: "Randevu alabilir miyim", at: "2026-12-04T15:00" }, { from: "admin", text: "Tabii, Book now'dan talep gönderebilirsin.", at: "2026-12-04T15:20" }] },
  { id: "selin@example.com", customerEmail: "selin@example.com", customerName: "Selin T.", unreadAdmin: true, unreadCustomer: false,
    messages: [{ from: "customer", text: "Can this one be done in color?", at: "2026-12-06T09:30", flashId: 1, flashName: "Crescent Moon" }] }
];

// ---------- localStorage'a kendini kaydeden state ----------
// useState gibi çalışır, ek olarak her değişiklikte değeri kaydeder.
function useSavedState(key, initial) {
  const [value, setValue] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initial;
    } catch { return initial; }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); }
    catch { /* tarayıcı hafızası dolarsa (çok büyük görsel) sessizce geç */ }
  }, [key, value]);
  return [value, setValue];
}

const DataContext = createContext(null);

export function DataProvider({ children }) {
  const [flashes, setFlashes] = useSavedState("flashes_v2", DEMO_FLASHES);
  const [orders, setOrders] = useSavedState("orders_v2", DEMO_ORDERS);
  const [threads, setThreads] = useSavedState("threads_v2", DEMO_THREADS);
  const [work, setWork] = useSavedState("work_v2", DEMO_WORK);
  const [content, setContentState] = useSavedState("content_v2", { en: {}, tr: {} });

  const nextId = (list) => list.reduce((max, x) => Math.max(max, x.id), 1000) + 1;

  // ================= ÜRÜNLER (flash tasarımlar) =================
  const getFlash = (id) => flashes.find((f) => f.id === Number(id));

  function addFlash({ name, img, stock }) {
    setFlashes((list) => [{ id: nextId(list), name, img, stock: Number(stock), added: new Date().toISOString().slice(0, 10) }, ...list]);
  }

  // Stok adedini değiştir (−1 / +1). Adet 0'ın altına inemez.
  function changeStock(id, delta) {
    setFlashes((list) => list.map((f) => (f.id === id ? { ...f, stock: Math.max(0, f.stock + delta) } : f)));
  }

  function removeFlash(id) {
    setFlashes((list) => list.filter((f) => f.id !== id));
  }

  // ================= SİPARİŞLER =================
  const getOrder = (id) => orders.find((o) => o.id === Number(id));
  const ordersOf = (email) => orders.filter((o) => o.email === email);

  function createOrder(data) {
    const order = { id: nextId(orders), status: "waiting", createdAt: new Date().toISOString().slice(0, 16), ...data };
    setOrders((list) => [order, ...list]);
    return order;
  }

  function updateOrder(id, changes) {
    const before = getOrder(id);
    setOrders((list) => list.map((o) => (o.id === id ? { ...o, ...changes } : o)));
    // Randevu onaylanınca flash'ın stoğu 1 azalır
    if (changes.status === "booked" && before && before.type === "flash") changeStock(before.flashId, -1);
  }

  // ================= MESAJLAR (ürün soruları dahil) =================
  // Her müşterinin admin'le tek bir konuşması (thread) var; kimliği e-postası.
  function sendMessage({ customerEmail, customerName, from, text, flashId, flashName }) {
    const msg = { from, text, at: new Date().toISOString().slice(0, 16), ...(flashId ? { flashId, flashName } : {}) };
    setThreads((list) => {
      const exists = list.find((th) => th.id === customerEmail);
      if (!exists) {
        return [{ id: customerEmail, customerEmail, customerName, messages: [msg], unreadAdmin: from === "customer", unreadCustomer: from === "admin" }, ...list];
      }
      // Yeni mesaj gelen konuşma listenin en üstüne çıksın
      const updated = { ...exists, messages: [...exists.messages, msg], unreadAdmin: from === "customer" ? true : exists.unreadAdmin, unreadCustomer: from === "admin" ? true : exists.unreadCustomer };
      return [updated, ...list.filter((th) => th.id !== customerEmail)];
    });
  }

  // Konuşma açılınca okundu say
  function markRead(threadId, who) {
    setThreads((list) => list.map((th) => (th.id === threadId ? { ...th, [who === "admin" ? "unreadAdmin" : "unreadCustomer"]: false } : th)));
  }

  // ================= MY WORK FOTOĞRAFLARI =================
  function addWork(src) { setWork((list) => [{ id: Date.now(), src }, ...list]); }
  function removeWork(id) { setWork((list) => list.filter((w) => w.id !== id)); }

  // ================= ADMİN'İN DÜZENLEDİĞİ YAZILAR =================
  function setContent(lang, key, value) {
    setContentState((c) => ({ ...c, [lang]: { ...c[lang], [key]: value } }));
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
