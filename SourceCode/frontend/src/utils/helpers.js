/* Küçük yardımcı fonksiyonlar — birden fazla sayfada kullanılıyor */

// Fiyatı "1.500 ₺" biçiminde yazar
export function formatPrice(p) {
  return p ? Number(p).toLocaleString("tr-TR") + " ₺" : "—";
}

// "0532 111 22 33" → https://wa.me/905321112233 (WhatsApp'ta sohbeti açan bağlantı)
export function whatsappLink(phone) {
  let digits = (phone || "").replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "9" + digits;
  return "https://wa.me/" + digits;
}

// Seçilen görseli en fazla 600 px'e küçültüp yazıya (data URL) çevirir.
// Neden? Şimdilik veriler tarayıcıda tutulduğu için büyük görseller sığmıyor.
// Backend adımında görsel dosya olarak sunucuya yüklenecek.
export function shrinkImage(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, 600 / Math.max(img.width, img.height));
        const canvas = document.createElement("canvas");
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.8));
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// Sipariş durumlarının renkleri (StatusChip bileşeni kullanıyor)
export const STATUS_COLORS = {
  waiting:    { bg: "#4a3a20", fg: "#f3d9a6" },
  price_sent: { bg: "#3b2a4a", fg: "#e1d3f3" },
  whatsapp:   { bg: "#1f4a33", fg: "#bfeccf" },
  booked:     { bg: "#2f4f6d", fg: "#dbe9f7" },
  completed:  { bg: "#2f5d42", fg: "#d9f3e3" },
  cancelled:  { bg: "#3a3030", fg: "#d8cccb" }
};
