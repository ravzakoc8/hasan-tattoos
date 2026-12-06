# Hasan Tattoos — Backend (Spring Boot + PostgreSQL)

## Katmanlar (hocanın 1. maddesi)

```
src/main/java/com/hasantattoos/backend/
├── controller/   → CONTROLLER: frontend'in istek attığı adresler (/api/...)
├── service/      → SERVICE: iş kuralları (stok düşme, sipariş durum geçişleri...)
├── repository/   → REPOSITORY: veritabanıyla konuşan katman (JpaRepository)
├── entity/       → ENTITY: veritabanı tabloları (AppUser, FlashDesign, TattooOrder, Message...)
├── dto/          → DTO: frontend'e giden / frontend'den gelen verinin şekli + doğrulama kuralları
├── security/     → SECURITY: Firebase token doğrulama, rol kontrolü, CORS
├── exception/    → EXCEPTION HANDLING: hataları düzenli JSON cevaplara çeviren katman
└── config/       → başlangıç verileri (DataSeeder)
```

Bir isteğin yolu: **Controller → Service → Repository → PostgreSQL**, cevap aynı yoldan DTO olarak döner.

## İlk çalıştırma

### 1) Veritabanını oluştur
pgAdmin'de soldaki **Servers → PostgreSQL 18 → Databases**'e sağ tıkla → **Create → Database** → adı: `hasantattoos` → **Save**.
Tabloları sen oluşturmayacaksın; backend ilk açılışta kendisi oluşturur.

### 2) Şifreyi yaz
`src/main/resources/application.properties` dosyasında şu satırdaki `sifreni_buraya_yaz` yerine PostgreSQL şifreni yaz:
```
spring.datasource.password=${DB_PASSWORD:sifreni_buraya_yaz}
```

### 3) VS Code'da çalıştır
1. VS Code'da sol taraftaki **Extensions** (dört kare) simgesine tıkla, şu iki eklentiyi kur:
   - **Extension Pack for Java** (Microsoft)
   - **Spring Boot Extension Pack** (VMware / Broadcom)
2. **File → Open Folder** ile `SourceCode/backend` klasörünü aç. Sağ altta "Java projesi yükleniyor" yazısı çıkar; ilk seferde kütüphaneler indirildiği için birkaç dakika sürebilir.
3. `src/main/java/com/hasantattoos/backend/BackendApplication.java` dosyasını aç, `main` metodunun üstünde çıkan **Run** yazısına tıkla.
4. Aşağıdaki terminalde `Started BackendApplication` yazısını görünce backend çalışıyor demektir.

### 4) Dene
Tarayıcıda aç: **http://localhost:8080/api/flashes** → ürünlerin JSON listesi görünmeli.
pgAdmin'de `hasantattoos → Schemas → public → Tables` altında tabloların oluştuğunu görebilirsin.

> "Firebase service account file not found" uyarısı normal. Firebase'i bir sonraki adımda bağlayacağız; o zamana kadar sadece herkese açık adresler (ürünler, My Work, yazılar) çalışır.

## API adresleri

| Kim | Metot ve adres | Ne yapar |
|---|---|---|
| Herkes | `GET /api/flashes` | Ürün listesi |
| Herkes | `GET /api/work`, `GET /api/content` | My Work fotoğrafları, düzenlenmiş yazılar |
| Giriş yapan | `GET /api/auth/me`, `POST /api/auth/register` | Kendi bilgisi, kayıt |
| Müşteri | `GET /api/orders/my` | Geçmiş siparişler (tarihleriyle) |
| Müşteri | `POST /api/orders`, `PATCH /api/orders/{id}/accept`, `/decline` | Sipariş ver, fiyatı kabul/ret |
| Müşteri | `GET /api/messages/my`, `POST /api/messages` | Konuşma, mesaj / ürün sorusu |
| Admin | `POST /api/admin/flashes`, `PATCH /api/admin/flashes/{id}/stock`, `DELETE ...` | Ürün ekleme, stok değiştirme, silme |
| Admin | `GET /api/admin/orders`, `PATCH .../{id}/price`, `/book`, `/cancel`, `/complete` | Sipariş yönetimi |
| Admin | `GET /api/admin/messages`, `POST /api/admin/messages/{customerId}` | Mesajlara cevap |
| Admin | `PUT /api/admin/content`, `POST/DELETE /api/admin/work` | Yazıları ve fotoğrafları düzenleme |
