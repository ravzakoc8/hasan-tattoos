/* =====================================================================
   DÜZENLENEBİLİR YAZILAR
   Admin bir yazıyı (ör. hero başlığı) düzenlediyse onu, düzenlemediyse
   çeviri dosyasındaki varsayılan metni döndürür.

   İki tür yazı var:
   - Çevrilen yazılar (başlık, About metni, konum): o anki dil için
     saklanır. Türkçe'de düzenlenen başlık İngilizce'yi değiştirmez.
   - Her dilde aynı olan bilgiler (isim, telefon, e-posta): "all" altında,
     dilden bağımsız saklanır. Bir kere yazınca iki dilde de görünür.
   ===================================================================== */
import { useData } from "../../context/DataContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";

// Çevrilmeyen (her dilde aynı) bilgiler ve varsayılan değerleri
const FIXED_DEFAULTS = {
  "contact.name": "Hasan Şahin KOÇ",
  "contact.phone": "05 36 XXX XX XX",
  "contact.email": ""
};

export default function useSiteText() {
  const { content, setContent } = useData();
  const { lang, t } = useLanguage();

  const isFixed = (key) => key in FIXED_DEFAULTS;

  function text(key) {
    if (isFixed(key)) return content.all?.[key] ?? FIXED_DEFAULTS[key];
    return content[lang]?.[key] ?? t(key);
  }

  function save(key, value) {
    setContent(isFixed(key) ? "all" : lang, key, value);
  }

  return { text, save };
}
