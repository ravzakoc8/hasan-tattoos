/* =====================================================================
   3) FLASH DESIGNS (ÜRÜNLER) — Figma: Frame 5 / Frame 20
   My Work ile aynı yan yana şerit. Her kartta:
     - görsel (tıklanınca o tasarım seçili hâlde sipariş sayfası açılır)
     - isim + stok ("3 adet kaldı" / "Tükendi")
     - "Bu tasarım hakkında soru sor" → soru penceresi (ürüne soru sorma)
   Giriş yapılmamışsa sipariş ve soru için önce giriş ekranına gidilir.
   Admin: + butonu Flash Stok sayfasına götürür (ürün ekleme orada).
   ===================================================================== */
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Snackbar, TextField } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import { useAuth } from "../../context/AuthContext.jsx";
import { useData } from "../../context/DataContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";

const WIDTHS = ["w25", "w22"];

export default function FlashSection() {
  const { user } = useAuth();
  const { flashes, sendMessage } = useData();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  const [asking, setAsking] = useState(null);     // soru sorulan flash (null = pencere kapalı)
  const [question, setQuestion] = useState("");
  const [sent, setSent] = useState(false);        // "sorun gönderildi" bildirimi

  // Görsele tıklayınca: sipariş sayfası (giriş yoksa önce giriş)
  function openOrder(flash) {
    if (isAdmin || flash.stock === 0) return;
    const target = `/order?flash=${flash.id}`;
    navigate(user ? target : `/login?next=${encodeURIComponent(target)}`);
  }

  // "Soru sor": giriş yoksa önce giriş
  function openAsk(flash) {
    if (!user) { navigate(`/login?next=${encodeURIComponent("/#design")}`); return; }
    setQuestion("");
    setAsking(flash);
  }

  function sendQuestion() {
    if (!question.trim()) return;
    sendMessage({
      customerEmail: user.email, customerName: user.username, from: "customer",
      text: question.trim(), flashId: asking.id, flashName: asking.name     // soru hangi ürüne ait
    });
    setAsking(null);
    setSent(true);
  }

  return (
    <section id="design" className="strip-section flash-section">
      <h2 className="script section-title">{t("flash.title")}</h2>

      <div className="photo-strip">
        {flashes.map((f, i) => (
          <div key={f.id} className={`strip-item flash-item ${WIDTHS[i % 2]} ${f.stock === 0 ? "sold" : ""}`}>
            <div className="thumb" role="button" tabIndex={0} aria-label={f.name}
              onClick={() => openOrder(f)} onKeyDown={(e) => e.key === "Enter" && openOrder(f)}>
              <img src={f.img} alt={f.name} onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
            </div>
            {f.stock === 0 && <span className="badge-corner">{t("flash.soldOut")}</span>}
            <div className="flash-meta">
              <span>{f.name}</span>
              <small>{f.stock === 0 ? t("flash.soldOut") : t("flash.left", { n: f.stock })}</small>
            </div>
            {!isAdmin && <button type="button" className="ask-link" onClick={() => openAsk(f)}>{t("flash.ask")}</button>}
          </div>
        ))}
      </div>

      {isAdmin && (
        <IconButton className="round-btn" aria-label="Add flash design" onClick={() => navigate("/admin/flash")}>
          <AddIcon />
        </IconButton>
      )}

      {/* Ürüne soru sorma penceresi */}
      <Dialog open={Boolean(asking)} onClose={() => setAsking(null)} fullWidth maxWidth="sm">
        <DialogTitle>{asking && t("ask.title", { name: asking.name })}</DialogTitle>
        <DialogContent>
          <TextField autoFocus fullWidth multiline minRows={4} sx={{ mt: 1 }}
            placeholder={t("ask.ph")} value={question} onChange={(e) => setQuestion(e.target.value)} />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button variant="outlined" color="inherit" onClick={() => setAsking(null)}>{t("edit.cancel")}</Button>
          <Button variant="contained" onClick={sendQuestion} disabled={!question.trim()}>{t("ask.send")}</Button>
        </DialogActions>
      </Dialog>

      <Snackbar open={sent} autoHideDuration={5000} onClose={() => setSent(false)} anchorOrigin={{ vertical: "bottom", horizontal: "center" }}>
        <Alert severity="success" variant="filled" onClose={() => setSent(false)}>{t("ask.sent")}</Alert>
      </Snackbar>
    </section>
  );
}
