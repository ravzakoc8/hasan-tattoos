/* =====================================================================
   SİPARİŞLERİM (/my-orders) — müşterinin geçmiş alışverişleri
   (Hocanın 3. maddesi: geçmiş satın almalar, tarihleriyle birlikte)
   - Üstte: dövmeci fiyat gönderdiyse "Kabul et / Reddet" kutusu
   - Altta: bütün siparişler; tarih, tasarım, durum, fiyat, randevu tarihi
   - Filtre: Tümü / Aktif / Tamamlanan / İptal
   ===================================================================== */
import { useState } from "react";
import { Link as RouterLink, useSearchParams } from "react-router-dom";
import { Alert, Box, Button, Paper, Stack, ToggleButton, ToggleButtonGroup, Typography } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import CustomerBar from "../components/CustomerBar.jsx";
import StatusChip from "../components/StatusChip.jsx";
import { useAuth } from "../context/AuthContext.jsx";
import { useData } from "../context/DataContext.jsx";
import { useLanguage } from "../i18n/LanguageContext.jsx";
import { formatPrice } from "../utils/helpers.js";
import { colors } from "../theme.js";

// Filtre → hangi durumlar
const GROUPS = {
  all: null,
  active: ["waiting", "price_sent", "whatsapp", "booked"],
  completed: ["completed"],
  cancelled: ["cancelled"]
};

export default function MyOrders() {
  const { user } = useAuth();
  const { ordersOf, getFlash, updateOrder } = useData();
  const { t, formatDate } = useLanguage();
  const [params] = useSearchParams();
  const [filter, setFilter] = useState("all");

  const mine = ordersOf(user.email);
  const offers = mine.filter((o) => o.status === "price_sent");
  const shown = mine.filter((o) => !GROUPS[filter] || GROUPS[filter].includes(o.status));

  return (
    <Box sx={{ minHeight: "100vh" }}>
      <CustomerBar />
      <Box component="main" sx={{ maxWidth: 1040, mx: "auto", px: { xs: 2, md: 3.5 }, py: { xs: 3, md: 5 } }}>
        <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 2, mb: 3 }}>
          <Box>
            <Typography variant="h1">{t("my.title")}</Typography>
            <Typography color="text.secondary">{t("my.sub")}</Typography>
          </Box>
          <Button component={RouterLink} to="/order" variant="outlined" color="inherit" startIcon={<AddIcon />}>{t("my.new")}</Button>
        </Box>

        {params.get("sent") === "1" && <Alert severity="success" sx={{ mb: 2, borderRadius: 4 }}>{t("my.sent")}</Alert>}

        {/* Fiyat teklifleri */}
        {offers.map((o) => (
          <Paper key={o.id} sx={{ p: 3, mb: 2, bgcolor: colors.wine, borderColor: colors.red, display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: 2 }}>
            <Box>
              <Typography sx={{ fontSize: 14, letterSpacing: ".1em", textTransform: "uppercase", color: "#f0b46a" }}>{t("my.offerLabel")}</Typography>
              <Typography sx={{ fontSize: 24, fontWeight: 700 }}>{o.design}</Typography>
              <Typography color="text.secondary">
                {t("my.price")}: <b style={{ color: "#fff" }}>{formatPrice(o.price)}</b>{o.priceNote && ` · ${t("my.note")}: “${o.priceNote}”`}
              </Typography>
            </Box>
            <Stack direction="row" spacing={1.5}>
              <Button variant="outlined" color="inherit" onClick={() => updateOrder(o.id, { status: "cancelled", reason: "Declined by customer" })}>{t("my.decline")}</Button>
              <Button variant="contained" onClick={() => updateOrder(o.id, { status: "whatsapp" })}>{t("my.accept")}</Button>
            </Stack>
          </Paper>
        ))}

        <ToggleButtonGroup exclusive value={filter} onChange={(_, v) => v && setFilter(v)} sx={{ my: 2, flexWrap: "wrap" }}>
          {[["all", "my.all"], ["active", "my.active"], ["completed", "my.done"], ["cancelled", "my.cancelledTab"]].map(([v, k]) => (
            <ToggleButton key={v} value={v} sx={{ px: 2.5 }}>{t(k)}</ToggleButton>
          ))}
        </ToggleButtonGroup>

        {shown.length === 0 ? (
          <Paper sx={{ p: 6, textAlign: "center" }}>
            <Typography color="text.secondary" sx={{ mb: 2 }}>{t("my.empty")}</Typography>
            <Button component={RouterLink} to="/order" variant="contained">{t("my.new")}</Button>
          </Paper>
        ) : (
          <Stack spacing={1.5}>
            {shown.map((o) => {
              const img = o.flashId ? getFlash(o.flashId)?.img : o.refImage;
              return (
                <Paper key={o.id} sx={{ p: 2.5, display: "flex", flexWrap: "wrap", alignItems: "center", gap: 2.5 }}>
                  {/* Küçük görsel: flash ise flash'ın görseli, özel ise yüklenen referans */}
                  <Box sx={{ width: 72, height: 72, borderRadius: 4, bgcolor: "#f1e8e2", overflow: "hidden", flex: "none", display: "flex", alignItems: "center", justifyContent: "center", color: colors.wine, fontFamily: "Italianno", fontSize: 38 }}>
                    {img ? <img src={img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} onError={(e) => (e.currentTarget.style.visibility = "hidden")} /> : o.design.charAt(0)}
                  </Box>
                  <Box sx={{ flex: "1 1 240px" }}>
                    <Typography sx={{ fontSize: 15 }} color="text.secondary">#{o.id} · {formatDate(o.createdAt)} · {t("type." + o.type)}</Typography>
                    <Typography sx={{ fontSize: 22, fontWeight: 700 }}>{o.design}</Typography>
                    <Typography color="text.secondary">
                      {o.appt && `${t("my.appt")}: ${formatDate(o.appt.date)}, ${o.appt.time} · `}
                      {t("placement." + o.placement)} · {t("size." + o.size).split(" · ")[0]} · {t("style." + o.style)}
                    </Typography>
                    {o.status === "whatsapp" && <Typography variant="body2" color="text.secondary">{t("my.whatsappInfo")}</Typography>}
                  </Box>
                  <Stack spacing={0.75} sx={{ alignItems: { xs: "flex-start", sm: "flex-end" } }}>
                    <StatusChip status={o.status} />
                    {o.price && <Typography variant="body2" color="text.secondary">{formatPrice(o.price)}</Typography>}
                  </Stack>
                </Paper>
              );
            })}
          </Stack>
        )}
      </Box>
    </Box>
  );
}
