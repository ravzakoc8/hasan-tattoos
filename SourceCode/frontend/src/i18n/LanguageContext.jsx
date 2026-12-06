/* =====================================================================
   DİL DESTEĞİ (EN / TR)
   ---------------------------------------------------------------------
   React "Context" yapısı: bir değeri bütün bileşenlerle paylaşmanın yolu.
   Burada paylaşılan değer: seçili dil + t() çeviri fonksiyonu.

   Kullanımı (herhangi bir bileşende):
     const { t, lang, setLang } = useLanguage();
     <span>{t("nav.work")}</span>              → "work" ya da "çalışmalar"
     t("flash.left", { n: 3 })                 → "3 left" ya da "3 adet kaldı"

   setLang("tr") çağrılınca state değişir, React de t() kullanan bütün
   bileşenleri kendiliğinden yeniden çizer. Seçim localStorage'a yazılır,
   sayfa yenilense de hatırlanır.
   ===================================================================== */
import { createContext, useContext, useEffect, useState } from "react";
import en from "./en.js";
import tr from "./tr.js";

const dictionaries = { en, tr };
const LanguageContext = createContext(null);

export function LanguageProvider({ children }) {
  // Başlangıç dili: daha önce seçilmiş olan, yoksa İngilizce
  const [lang, setLang] = useState(() => localStorage.getItem("lang") || "en");

  // Dil her değiştiğinde kaydet ve <html lang=".."> etiketini güncelle
  useEffect(() => {
    localStorage.setItem("lang", lang);
    document.documentElement.lang = lang;
  }, [lang]);

  // t("anahtar", {n: 3}) → metni bul, {n} gibi yerleri doldur
  function t(key, values = {}) {
    const text = dictionaries[lang][key] ?? dictionaries.en[key] ?? key;
    return text.replace(/\{(\w+)\}/g, (_, name) => (values[name] ?? ""));
  }

  // Tarih biçimi de dile göre: "6 Ara 2026" / "6 Dec 2026"
  function formatDate(iso) {
    if (!iso) return "—";
    const d = new Date(iso.length === 10 ? iso + "T00:00" : iso);
    return d.toLocaleDateString(lang === "tr" ? "tr-TR" : "en-GB", { day: "numeric", month: "short", year: "numeric" });
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t, formatDate }}>
      {children}
    </LanguageContext.Provider>
  );
}

// Bileşenlerin kısa yoldan dile ulaşması için
export function useLanguage() {
  return useContext(LanguageContext);
}
