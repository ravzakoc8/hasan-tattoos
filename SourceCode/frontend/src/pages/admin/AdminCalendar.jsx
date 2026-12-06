/* =====================================================================
   ADMİN · TAKVİM (/admin/calendar)
   Sadece "Anlaştık" ile onaylanmış (booked) ve tamamlanmış siparişler
   görünür. Haftalık görünüm: Pazartesi–Cumartesi, 11:00–21:00.
   Bir randevuya tıklayınca sağda detayı ve "Tamamlandı yap" butonu çıkar.
   ===================================================================== */
import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Box, Button, IconButton, Paper, Stack, Typography } from "@mui/material";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import StatusChip from "../../components/StatusChip.jsx";
import { useData } from "../../context/DataContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";
import { formatPrice, whatsappLink } from "../../utils/helpers.js";
import { colors } from "../../theme.js";

const FIRST_HOUR = 11;
const HOURS = 10;

// Tarih yardımcıları
const mondayOf = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7));
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export default function AdminCalendar() {
  const { orders, updateOrder } = useData();
  const { t, lang, formatDate } = useLanguage();
  const [params] = useSearchParams();
  const start = params.get("date") ? new Date(params.get("date") + "T00:00") : new Date();
  const [weekStart, setWeekStart] = useState(mondayOf(start));
  const [selectedId, setSelectedId] = useState(null);

  const locale = lang === "tr" ? "tr-TR" : "en-GB";
  const days = [0, 1, 2, 3, 4, 5].map((i) => addDays(weekStart, i));
  const today = iso(new Date());

  // Bu haftaya düşen randevular
  const appts = orders
    .filter((o) => o.appt && (o.status === "booked" || o.status === "completed"))
    .map((o) => ({ order: o, col: days.findIndex((d) => iso(d) === o.appt.date) }))
    .filter((a) => a.col !== -1);

  const selected = orders.find((o) => o.id === selectedId);

  return (
    <>
      <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 2, mb: 3 }}>
        <Box>
          <Typography variant="h1">{t("cal.title")}</Typography>
          <Typography color="text.secondary">
            {weekStart.toLocaleDateString(locale, { day: "numeric", month: "long" })} – {addDays(weekStart, 5).toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" })} · {appts.length} {t("cal.appts")}
          </Typography>
        </Box>
        <Stack direction="row" spacing={1}>
          <IconButton aria-label={t("cal.prev")} onClick={() => setWeekStart(addDays(weekStart, -7))} sx={{ border: "1px solid #8a4a58" }}><ChevronLeftIcon /></IconButton>
          <IconButton aria-label={t("cal.next")} onClick={() => setWeekStart(addDays(weekStart, 7))} sx={{ border: "1px solid #8a4a58" }}><ChevronRightIcon /></IconButton>
        </Stack>
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2.75, alignItems: "flex-start" }}>
        {/* Haftalık ızgara: 1. sütun saatler, sonraki 6 sütun günler */}
        <Box sx={{ flex: "3 1 560px", minWidth: 0, overflowX: "auto", bgcolor: "#240a10", borderRadius: 5.5 }}>
          <Box sx={{ minWidth: 680, display: "grid", gridTemplateColumns: "60px repeat(6, minmax(0, 1fr))", gridTemplateRows: `54px repeat(${HOURS}, 56px)` }}>
            {days.map((d, i) => (
              <Box key={i} sx={{ gridRow: 1, gridColumn: i + 2, px: 1.25, display: "flex", flexDirection: "column", justifyContent: "center", borderLeft: `1px solid ${colors.wine}`, bgcolor: iso(d) === today ? colors.wine : "transparent" }}>
                <Typography variant="body2" color="text.secondary">{d.toLocaleDateString(locale, { weekday: "short" })}</Typography>
                <b>{d.getDate()}</b>
              </Box>
            ))}
            {Array.from({ length: HOURS }, (_, h) => (
              <Box key={h} sx={{ gridColumn: "1 / -1", gridRow: h + 2, borderTop: `1px solid ${colors.wine}`, px: 1, pt: 0.5, fontSize: 14, color: "text.secondary" }}>
                {FIRST_HOUR + h}:00
              </Box>
            ))}
            {appts.map(({ order: o, col }) => {
              const row = Math.max(0, Number(o.appt.time.split(":")[0]) - FIRST_HOUR);
              const isFlash = o.type === "flash";
              return (
                <Box key={o.id} component="button" type="button" onClick={() => setSelectedId(o.id)}
                  sx={{ gridColumn: col + 2, gridRow: `${row + 2} / span ${Math.min(o.appt.duration || 1, HOURS - row)}`, zIndex: 1, m: "3px", p: 1,
                    borderRadius: 3, border: 0, borderLeft: `4px solid ${isFlash ? "#e0607a" : "#8fb6dd"}`, bgcolor: isFlash ? "#5a1a26" : "#24384d",
                    outline: o.id === selectedId ? "2px solid #fff" : "none", color: "#fff", textAlign: "left", font: "inherit", fontSize: 15, cursor: "pointer", overflow: "hidden" }}>
                  <b>{o.appt.time}</b><br />{o.customer}<br /><span style={{ color: colors.pink }}>{o.design}</span>
                </Box>
              );
            })}
          </Box>
        </Box>

        {/* Sağ: seçili randevu + renk açıklaması */}
        <Stack spacing={1.75} sx={{ flex: "1 1 260px" }}>
          <Paper sx={{ p: 2.5 }}>
            {!selected ? <Typography color="text.secondary">{t("cal.none")}</Typography> : (
              <Stack spacing={1}>
                <Typography color="text.secondary">{t("cal.selected")}</Typography>
                <Typography sx={{ fontWeight: 700 }}>{selected.customer} · {selected.design}</Typography>
                <Typography>{formatDate(selected.appt.date)} · {selected.appt.time} · {selected.appt.duration} {t("cal.hours")}</Typography>
                <Typography color="text.secondary">{t("placement." + selected.placement)} · {t("style." + selected.style)}</Typography>
                <Typography color="text.secondary">#{selected.id} · {formatPrice(selected.price)}</Typography>
                <Box><StatusChip status={selected.status} audience="admin" /></Box>
                <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap", pt: 1 }}>
                  <Button variant="outlined" color="success" startIcon={<WhatsAppIcon />} href={whatsappLink(selected.phone)} target="_blank" rel="noopener">WhatsApp</Button>
                  {selected.status === "booked" && <Button variant="contained" onClick={() => updateOrder(selected.id, { status: "completed" })}>{t("cal.markDone")}</Button>}
                </Stack>
              </Stack>
            )}
          </Paper>
          <Paper sx={{ p: 2.5 }}>
            <Typography color="text.secondary" sx={{ mb: 1 }}>{t("cal.legend")}</Typography>
            {[["#e0607a", "cal.legendFlash"], ["#8fb6dd", "cal.legendCustom"]].map(([c, k]) => (
              <Box key={k} sx={{ display: "flex", alignItems: "center", gap: 1 }}><Box sx={{ width: 14, height: 14, borderRadius: 1, bgcolor: c }} />{t(k)}</Box>
            ))}
          </Paper>
        </Stack>
      </Box>
    </>
  );
}
