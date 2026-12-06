# Hasan Tattoos — Frontend (React + Material UI)

## Bilgisayarında çalıştırma

1. Bu klasörü (`SourceCode/frontend`) VS Code ile aç: **File → Open Folder**.
2. VS Code'da terminali aç: **Terminal → New Terminal**.
3. Paketleri kur (sadece ilk seferde, 1–2 dakika sürer):
   ```
   npm install
   ```
4. Siteyi başlat:
   ```
   npm run dev
   ```
   Tarayıcıda kendiliğinden `http://localhost:5173` açılır. Açılmazsa adresi kendin yaz.
5. Durdurmak için terminalde **Ctrl + C**.

Kodda bir değişiklik yapıp kaydettiğinde sayfa kendiliğinden yenilenir.

> Teslimden önce `node_modules` klasörünü sil (hoca öyle istiyor). Gerekince `npm install` ile geri gelir.

## Denemek için

- **Müşteri:** Book now → Sign up here → kayıt ol. Ya da herhangi bir e-posta ve şifreyle giriş yap.
- **Admin:** `admin@hasantattoos.com` ve herhangi bir şifre.
- Her şeyi sıfırlamak için tarayıcıda F12 → Console → `localStorage.clear()` yaz, sayfayı yenile.

Şimdilik veriler tarayıcıda (localStorage) tutuluyor ve şifre kontrol edilmiyor. Backend adımında Spring Boot + PostgreSQL + Firebase'e bağlanacak.

## Klasör yapısı

```
frontend/
├── index.html              → tek HTML dosyası; React her şeyi <div id="root"> içine çizer
├── package.json            → kullanılan paketler (React, MUI, React Router, Vite)
├── vite.config.js          → geliştirme sunucusu ayarı
├── public/img/             → görseller (Figma'dan alındı)
└── src/
    ├── main.jsx            → başlangıç noktası: tema, router ve context'leri sarar
    ├── App.jsx             → hangi adreste hangi sayfa (Routes)
    ├── theme.js            → MUI teması: Figma renkleri, fontlar, köşeler
    ├── styles/global.css   → ana sayfa + giriş/kayıt (Figma ölçüleri, --u birimi)
    ├── i18n/               → EN / TR çeviriler ve dil context'i
    ├── context/
    │   ├── AuthContext.jsx → kim giriş yaptı (ileride Firebase)
    │   └── DataContext.jsx → ürünler, stok, siparişler, mesajlar (ileride Spring Boot API)
    ├── utils/helpers.js    → fiyat biçimi, WhatsApp bağlantısı, görsel küçültme
    ├── components/
    │   ├── home/           → ana sayfanın bölümleri: Hero, My Work, Flash, Sohbet, About
    │   ├── admin/          → admin menüsü (AdminLayout), sipariş detayı
    │   └── ...             → zil, profil menüsü, dil düğmesi, durum etiketi, üst menü
    └── pages/
        ├── Home.jsx, Login.jsx, Register.jsx
        ├── Order.jsx       → sipariş ver
        ├── MyOrders.jsx    → geçmiş siparişler (tarihleriyle)
        └── admin/          → Siparişler, Takvim, Flash Stok, Mesajlar
```

## Hocanın maddeleri nerede?

| Madde | Nerede |
|---|---|
| 3 — Geçmiş satın almalar, tarihleriyle | `pages/MyOrders.jsx` |
| 4 — Ürünlere soru sorma, admin cevabı | `components/home/FlashSection.jsx` ("Bu tasarım hakkında soru sor") + `pages/admin/AdminMessages.jsx` |
| 5 — Admin: ürün ekleme | `pages/admin/AdminFlash.jsx` (sağdaki form) |
| 5 — Admin: stok adedi değiştirme | `pages/admin/AdminFlash.jsx` (− / + butonları) |
| 5 — Admin: mesajlara cevap | `pages/admin/AdminMessages.jsx` |
| 6 — UI/UX | `theme.js`, `styles/global.css`, telefona uyum (`@media`, MUI `xs/md`) |
| 1, 2 — Katmanlı backend, güvenlik | Backend adımında (`SourceCode/backend`) |
