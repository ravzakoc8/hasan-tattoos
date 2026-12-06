/* =====================================================================
   SİPARİŞ VER (/order) — müşteri
   1) Tasarım: flash (stokta olanlar seçilebilir) ya da özel tasarım
   2) Detaylar: boyut, bölge, stil, tarih, not
   3) İletişim: ad, WhatsApp numarası (hesaptan dolu gelir)
   Gönderilince sipariş "waiting" durumunda oluşur, Siparişlerim'e gidilir.
   ===================================================================== */
import { useState } from "react";
import { Link as RouterLink, useNavigate, useSearchParams } from "react-router-dom";
import {
  Alert, Box, Button, Card, CardActionArea, CardContent, Chip, MenuItem, Paper, Stack,
  TextField, ToggleButton, ToggleButtonGroup, Typography
} from "@mui/material";
import HistoryIcon from "@mui/icons-material/History";
import UploadIcon from "@mui/icons-material/UploadOutlined";
import CustomerBar from "../components/CustomerBar.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useData } from "../context/DataContext.jsx";
import { useLanguage } from "../i18n/LanguageContext.jsx";
import { shrinkImage } from "../utils/helpers.js";
import { colors } from "../theme.js";

const PLACEMENTS = ["forearm", "upper_arm", "wrist", "leg", "back", "chest", "other"];

export default function Order() {
  const { user } = useAuth();
  const { flashes, getFlash, createOrder } = useData();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [mode, setMode] = useState("flash");                                   // "flash" | "custom"
  const [flashId, setFlashId] = useState(params.get("flash") ? Number(params.get("flash")) : null);
  const [refImages, setRefImages] = useState([]);                              // özel tasarım görselleri
  const [form, setForm] = useState({
    idea: "", size: "small", placement: "forearm", style: "bw", date: "", notes: "",
    name: user.username || "", phone: user.phone || ""
  });
  const [error, setError] = useState("");
  const set = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  const flash = flashId ? getFlash(flashId) : null;

  async function handleFiles(e) {
    const files = Array.from(e.target.files).slice(0, 3);       // en fazla 3 görsel
    setRefImages(await Promise.all(files.map(shrinkImage)));
  }

  // async: siparişin backend'e kaydedilmesini bekliyoruz (await)
  async function handleSubmit(e) {
    e.preventDefault();
    // Doğrulama: tasarım seçilmeli, ad ve telefon dolu olmalı
    if ((mode === "flash" && (!flash || flash.stock === 0)) || (mode === "custom" && !form.idea.trim() && !refImages.length)) {
      setError(t("order.errorDesign")); return;
    }
    if (!form.name.trim() || !form.phone.trim()) { setError(t("order.errorPhone")); return; }

    try {
      await createOrder({
        customer: form.name.trim(), email: user.email, phone: form.phone.trim(),
        type: mode, flashId: mode === "flash" ? flash.id : null,
        design: mode === "flash" ? flash.name : (form.idea.trim().slice(0, 40) || t("order.custom")),
        idea: form.idea.trim(), refImage: refImages[0] || null,
        size: form.size, placement: form.placement, style: form.style, date: form.date, notes: form.notes.trim()
      });
      navigate("/my-orders?sent=1");
    } catch (err) {
      setError(err.message);     // ör. "Sold out" — backend'in mesajı
    }
  }

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <CustomerBar />
      <Box component="main" sx={{ maxWidth: 1240, mx: "auto", px: { xs: 2, md: 3.5 }, py: { xs: 3, md: 5 } }}>
        {/* Başlık */}
        <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 2, mb: 4 }}>
          <Box>
            <Typography variant="h1">{t("order.title")}</Typography>
            <Typography color="text.secondary">{t("order.sub")}</Typography>
          </Box>
          <Button component={RouterLink} to="/my-orders" variant="outlined" color="inherit" startIcon={<HistoryIcon />}>{t("order.myOrders")}</Button>
        </Box>

        <Box component="form" onSubmit={handleSubmit} noValidate sx={{ display: "flex", flexWrap: "wrap", gap: 3.5, alignItems: "flex-start" }}>
          <Stack spacing={3} sx={{ flex: "999 1 620px", minWidth: 0 }}>

            {/* 1) Tasarım seçimi */}
            <Paper sx={{ p: 3.5 }}>
              <Typography variant="h3" sx={{ mb: 2 }}>{t("order.step1")}</Typography>
              <ToggleButtonGroup exclusive value={mode} onChange={(_, v) => v && setMode(v)} sx={{ mb: 2.5 }}>
                <ToggleButton value="flash" sx={{ borderRadius: "999px 0 0 999px", px: 3 }}>{t("order.flashTab")}</ToggleButton>
                <ToggleButton value="custom" sx={{ borderRadius: "0 999px 999px 0", px: 3 }}>{t("order.customTab")}</ToggleButton>
              </ToggleButtonGroup>

              {mode === "flash" ? (
                <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(165px, 1fr))", gap: 1.75 }}>
                  {flashes.map((f) => (
                    <Card key={f.id} sx={{ bgcolor: "#000", border: `2px solid ${f.id === flashId ? "#fff" : "transparent"}`, opacity: f.stock === 0 ? 0.45 : 1 }}>
                      <CardActionArea disabled={f.stock === 0} onClick={() => setFlashId(f.id)}>
                        <Box sx={{ height: 150, bgcolor: "#f1e8e2" }}>
                          <img src={f.img} alt={f.name} style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
                        </Box>
                        <CardContent sx={{ py: 1.2 }}>
                          <Typography sx={{ fontWeight: 700 }}>{f.name}</Typography>
                          <Typography variant="body2" color="text.secondary">
                            {f.stock === 0 ? t("flash.soldOut") : t("flash.left", { n: f.stock })}
                          </Typography>
                        </CardContent>
                      </CardActionArea>
                    </Card>
                  ))}
                </Box>
              ) : (
                <Stack spacing={2}>
                  <Button component="label" variant="outlined" color="inherit" startIcon={<UploadIcon />}
                    sx={{ borderStyle: "dashed", borderRadius: 4, py: 3 }}>
                    {t("order.upload")} · {t("order.uploadHint")}
                    <input type="file" accept="image/*" multiple hidden onChange={handleFiles} />
                  </Button>
                  {refImages.length > 0 && (
                    <Stack direction="row" spacing={1}>
                      {refImages.map((src, i) => <img key={i} src={src} alt="" style={{ width: 84, height: 84, objectFit: "cover", borderRadius: 12 }} />)}
                    </Stack>
                  )}
                  <TextField label={t("order.idea")} placeholder={t("order.ideaPh")} multiline minRows={4} value={form.idea} onChange={set("idea")} />
                </Stack>
              )}
            </Paper>

            {/* 2) Detaylar */}
            <Paper sx={{ p: 3.5 }}>
              <Typography variant="h3" sx={{ mb: 2 }}>{t("order.step2")}</Typography>
              <Typography color="text.secondary" sx={{ mb: 1 }}>{t("order.size")}</Typography>
              <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap", mb: 3 }}>
                {["small", "medium", "large"].map((s) => (
                  <Chip key={s} label={t("size." + s)} clickable onClick={() => setForm({ ...form, size: s })}
                    variant={form.size === s ? "filled" : "outlined"}
                    sx={{ height: 42, px: 1, fontSize: 16, ...(form.size === s && { bgcolor: "#fff", color: "#0a0a0a" }) }} />
                ))}
              </Stack>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))", gap: 2, mb: 2 }}>
                <TextField select label={t("order.placement")} value={form.placement} onChange={set("placement")}>
                  {PLACEMENTS.map((p) => <MenuItem key={p} value={p}>{t("placement." + p)}</MenuItem>)}
                </TextField>
                <TextField select label={t("order.style")} value={form.style} onChange={set("style")}>
                  <MenuItem value="bw">{t("style.bw")}</MenuItem>
                  <MenuItem value="color">{t("style.color")}</MenuItem>
                </TextField>
                <TextField type="date" label={t("order.date")} value={form.date} onChange={set("date")} slotProps={{ inputLabel: { shrink: true } }} />
              </Box>
              <TextField fullWidth label={t("order.notes")} placeholder={t("order.notesPh")} multiline minRows={3} value={form.notes} onChange={set("notes")} />
            </Paper>

            {/* 3) İletişim */}
            <Paper sx={{ p: 3.5 }}>
              <Typography variant="h3" sx={{ mb: 2 }}>{t("order.step3")}</Typography>
              <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: 2 }}>
                <TextField label={t("order.name")} value={form.name} onChange={set("name")} autoComplete="name" />
                <TextField label={t("order.phone")} helperText={t("order.phoneHint")} value={form.phone} onChange={set("phone")} autoComplete="tel" />
              </Box>
            </Paper>
          </Stack>

          {/* Sağdaki özet kutusu */}
          <Box sx={{ flex: "1 1 300px", position: { md: "sticky" }, top: 20, bgcolor: colors.wine, borderRadius: 5.5, p: 3.5 }}>
            <Typography variant="h2" sx={{ mb: 2 }}>{t("order.summary")}</Typography>
            <Box sx={{ borderBottom: `1px solid ${colors.border}`, pb: 2, mb: 2 }}>
              <Typography color="text.secondary">{t("order.design")}</Typography>
              <Typography sx={{ fontSize: 24, fontWeight: 700 }}>
                {mode === "custom" ? t("order.custom") : flash ? flash.name : t("order.pick")}
              </Typography>
              <Typography color="text.secondary">
                {mode === "custom" ? t("order.customNote") : flash ? t("flash.left", { n: flash.stock }) : ""}
              </Typography>
            </Box>
            <Typography sx={{ fontWeight: 700, mb: 1 }}>{t("order.next")}</Typography>
            {[1, 2, 3].map((n) => (
              <Box key={n} sx={{ display: "flex", gap: 1.5, mb: 1.5 }}>
                <Typography variant="h2" component="span" sx={{ fontSize: 36, width: 20, lineHeight: 0.9 }}>{n}</Typography>
                <Typography>{t("order.next" + n)}</Typography>
              </Box>
            ))}
            {error && <Alert severity="error" sx={{ my: 2 }}>{error}</Alert>}
            <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 1 }}>{t("order.send")}</Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}
