/* =====================================================================
   2) MY WORK — Figma: Frame 4 (müşteri) / Frame 17 (admin)
   Fotoğraflar yan yana bir şerit; fazlası yana kaydırılır.
   Admin: sağ alttaki + ile fotoğraf ekler, her fotoğrafın köşesindeki
   × ile siler.
   ===================================================================== */
import { IconButton } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CloseIcon from "@mui/icons-material/Close";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";
import { shrinkImage } from "../../utils/helpers.js";

// Figma'daki resim genişlikleri sırayla tekrar eder
const WIDTHS = ["w30", "w21", "w22", "w25", "w28"];

export default function WorkSection() {
  const { user } = useAuth();
  const { work, addWork, removeWork } = useData();
  const { t } = useLanguage();
  const isAdmin = user?.role === "admin";

  async function handleAdd(e) {
    const file = e.target.files[0];
    if (file) addWork(await shrinkImage(file));
    e.target.value = "";
  }

  return (
    <section id="work" className="strip-section work-section">
      <h2 className="script section-title">{t("work.title")}</h2>
      <div className="photo-strip">
        {work.map((w, i) => (
          <figure key={w.id} className={`strip-item ${WIDTHS[i % WIDTHS.length]}`} style={{ margin: 0 }}>
            <img src={w.src} alt={`${t("work.title")} ${i + 1}`} onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
            {isAdmin && (
              <IconButton className="remove-btn" size="small" aria-label="Remove" onClick={() => removeWork(w.id)}>
                <CloseIcon fontSize="small" />
              </IconButton>
            )}
          </figure>
        ))}
      </div>
      {isAdmin && (
        // component="label": butona basınca gizli dosya seçme kutusu açılır
        <IconButton className="round-btn" component="label" aria-label="Add photo">
          <AddIcon />
          <input type="file" accept="image/*" hidden onChange={handleAdd} />
        </IconButton>
      )}
    </section>
  );
}
