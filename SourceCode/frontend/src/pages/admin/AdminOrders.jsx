/* =====================================================================
   ADMİN · SİPARİŞLER (/admin/orders)
   Sekmeler:
     Incoming    → fiyat bekleyenler: fiyat gönder ya da reddet
     On WhatsApp → fiyatı kabul edilenler: Anlaştık (takvime) / Anlaşamadık
     All orders  → bütün siparişler tablo hâlinde, durum filtresiyle
   ===================================================================== */
import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  Alert, Box, Button, Chip, Divider, MenuItem, Paper, Stack, Tab, Table, TableBody, TableCell,
  TableContainer, TableHead, TableRow, Tabs, TextField, ToggleButton, ToggleButtonGroup, Typography
} from "@mui/material";
import OrderDetail from "../../components/admin/OrderDetail.jsx";
import StatusChip from "../../components/StatusChip.jsx";
import { useData } from "../../context/DataContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";
import { formatPrice } from "../../utils/helpers.js";
import { colors } from "../../theme.js";

// ---------- Fiyat gönderme formu (Incoming sekmesi) ----------
function PriceForm({ order }) {
  const { updateOrder } = useData();
  const { t } = useLanguage();
  const [price, setPrice] = useState("");
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  function send(e) {
    e.preventDefault();
    if (!Number(price)) { setError(t("admin.priceError")); return; }
    updateOrder(order.id, { status: "price_sent", price: Number(price), priceNote: note.trim() });
  }

  return (
    <Box component="form" onSubmit={send} noValidate>
      <Typography sx={{ fontWeight: 700, mb: 1.5 }}>{t("admin.sendPrice")}</Typography>
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "1fr 2fr" }, gap: 2 }}>
        <TextField type="number" label={t("admin.priceLabel")} value={price} onChange={(e) => setPrice(e.target.value)} />
        <TextField label={t("admin.noteLabel")} placeholder={t("admin.notePh")} value={note} onChange={(e) => setNote(e.target.value)} />
      </Box>
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      <Stack direction="row" spacing={1.5} sx={{ justifyContent: "flex-end", mt: 2 }}>
        <Button color="inherit" variant="outlined" onClick={() => updateOrder(order.id, { status: "cancelled", reason: "Rejected by artist" })}>{t("admin.reject")}</Button>
        <Button type="submit" variant="contained">{t("admin.sendBtn")}</Button>
      </Stack>
    </Box>
  );
}

// ---------- Anlaştık / Anlaşamadık formu (On WhatsApp sekmesi) ----------
function OutcomeForm({ order }) {
  const { updateOrder } = useData();
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [outcome, setOutcome] = useState("agreed");
  const [appt, setAppt] = useState({ date: order.date || "", time: "", duration: 1 });
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");

  function save(e) {
    e.preventDefault();
    if (outcome === "agreed") {
      if (!appt.date || !appt.time) { setError(t("admin.dateError")); return; }
      // booked → DataContext stoktan 1 düşürür, takvim bu siparişi gösterir
      updateOrder(order.id, { status: "booked", appt: { ...appt, duration: Number(appt.duration) } });
      navigate(`/admin/calendar?date=${appt.date}`);
    } else {
      updateOrder(order.id, { status: "cancelled", reason: reason.trim() });
    }
  }

  return (
    <Box component="form" onSubmit={save} noValidate>
      <Typography color="text.secondary">{formatPrice(order.price)}{order.priceNote && ` · ${order.priceNote}`}</Typography>
      <Typography sx={{ fontWeight: 700, my: 1.5 }}>{t("admin.howEnded")}</Typography>
      <ToggleButtonGroup exclusive value={outcome} onChange={(_, v) => v && setOutcome(v)} sx={{ mb: 2.5 }}>
        <ToggleButton value="agreed" sx={{ px: 3 }}>{t("admin.agreed")}</ToggleButton>
        <ToggleButton value="notAgreed" sx={{ px: 3 }}>{t("admin.notAgreed")}</ToggleButton>
      </ToggleButtonGroup>

      {outcome === "agreed" ? (
        <>
          <Box sx={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: 2 }}>
            <TextField type="date" label={t("admin.col.date")} value={appt.date} onChange={(e) => setAppt({ ...appt, date: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField type="time" label={t("admin.time")} value={appt.time} onChange={(e) => setAppt({ ...appt, time: e.target.value })} slotProps={{ inputLabel: { shrink: true } }} />
            <TextField select label={t("admin.duration")} value={appt.duration} onChange={(e) => setAppt({ ...appt, duration: e.target.value })}>
              {[1, 2, 3, 4].map((h) => <MenuItem key={h} value={h}>{h}</MenuItem>)}
            </TextField>
          </Box>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{t("admin.agreedHint")}</Typography>
        </>
      ) : (
        <>
          <TextField fullWidth label={t("admin.reason")} placeholder={t("admin.reasonPh")} value={reason} onChange={(e) => setReason(e.target.value)} />
          <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{t("admin.closeHint")}</Typography>
        </>
      )}
      {error && <Alert severity="error" sx={{ mt: 2 }}>{error}</Alert>}
      <Stack direction="row" sx={{ justifyContent: "flex-end", mt: 2 }}>
        <Button type="submit" variant={outcome === "agreed" ? "contained" : "outlined"} color={outcome === "agreed" ? "primary" : "inherit"}>
          {outcome === "agreed" ? t("admin.saveCal") : t("admin.close")}
        </Button>
      </Stack>
    </Box>
  );
}

// ---------- Solda liste, sağda detay ----------
function SplitView({ orders, hint, hintColor, Form }) {
  const { t, formatDate } = useLanguage();
  const [selectedId, setSelectedId] = useState(null);
  if (!orders.length) return <Paper sx={{ p: 6, textAlign: "center", color: "text.secondary" }}>{t("admin.empty")}</Paper>;

  const current = orders.find((o) => o.id === selectedId) || orders[0];
  return (
    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2.75, alignItems: "flex-start" }}>
      <Stack spacing={1.25} sx={{ flex: "1 1 300px" }}>
        {orders.map((o) => (
          <Box key={o.id} component="button" type="button" onClick={() => setSelectedId(o.id)}
            sx={{ textAlign: "left", font: "inherit", color: "#fff", cursor: "pointer", borderRadius: 4.5, p: 2,
              bgcolor: o.id === current.id ? colors.wine : "#240a10", border: `1px solid ${o.id === current.id ? colors.pink : colors.wine}` }}>
            <Box sx={{ display: "flex", justifyContent: "space-between" }}><b>{o.customer}</b><Typography variant="body2" color="text.secondary">{formatDate(o.createdAt)}</Typography></Box>
            <div>{o.design}</div>
            <Typography variant="body2" sx={{ color: hintColor }}>{t("type." + o.type)} · {hint}</Typography>
          </Box>
        ))}
      </Stack>
      <Paper sx={{ flex: "2 1 460px", p: 3.25 }}>
        <OrderDetail order={current} />
        <Divider sx={{ my: 2.5 }} />
        {/* key: başka siparişe geçince formun içi sıfırlansın */}
        <Form key={current.id} order={current} />
      </Paper>
    </Box>
  );
}

// ---------- Bütün siparişler tablosu ----------
const STATUSES = ["waiting", "price_sent", "whatsapp", "booked", "completed", "cancelled"];

function AllOrders() {
  const { orders } = useData();
  const { t, formatDate } = useLanguage();
  const [status, setStatus] = useState("all");
  const shown = orders.filter((o) => status === "all" || o.status === status);

  return (
    <>
      <Stack direction="row" spacing={1} useFlexGap sx={{ flexWrap: "wrap", mb: 2 }}>
        {["all", ...STATUSES].map((s) => (
          <Chip key={s} clickable onClick={() => setStatus(s)} label={s === "all" ? t("admin.filterAll") : t("status.admin." + s)}
            variant={status === s ? "filled" : "outlined"} sx={status === s ? { bgcolor: "#fff", color: "#0a0a0a" } : {}} />
        ))}
      </Stack>
      <TableContainer component={Paper}>
        <Table sx={{ minWidth: 720 }}>
          <TableHead>
            <TableRow>
              {["order", "customer", "design", "date", "price", "status"].map((c) => (
                <TableCell key={c} sx={{ color: "text.secondary", textTransform: "uppercase", fontSize: 14 }}>{t("admin.col." + c)}</TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {shown.map((o) => (
              <TableRow key={o.id}>
                <TableCell sx={{ color: "text.secondary" }}>#{o.id}</TableCell>
                <TableCell>{o.customer}</TableCell>
                <TableCell>{o.design}</TableCell>
                <TableCell>{formatDate(o.appt ? o.appt.date : o.createdAt)}</TableCell>
                <TableCell>{formatPrice(o.price)}</TableCell>
                <TableCell><StatusChip status={o.status} audience="admin" /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  );
}

export default function AdminOrders() {
  const { orders } = useData();
  const { t } = useLanguage();
  const [params, setParams] = useSearchParams();
  const tab = params.get("tab") || "incoming";       // sekme adres çubuğunda: bildirimden direkt açılabilsin

  const incoming = orders.filter((o) => o.status === "waiting");
  const onWhatsapp = orders.filter((o) => o.status === "whatsapp");

  return (
    <>
      <Box sx={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "flex-end", gap: 2, mb: 3 }}>
        <Typography variant="h1">{t("admin.orders")}</Typography>
        <Tabs value={tab} onChange={(_, v) => setParams({ tab: v })} variant="scrollable" allowScrollButtonsMobile>
          <Tab value="incoming" label={`${t("admin.incoming")} (${incoming.length})`} />
          <Tab value="whatsapp" label={`${t("admin.whatsapp")} (${onWhatsapp.length})`} />
          <Tab value="all" label={t("admin.all")} />
        </Tabs>
      </Box>

      {tab === "incoming" && <SplitView orders={incoming} hint={t("admin.waitingPrice")} hintColor="#f0b46a" Form={PriceForm} />}
      {tab === "whatsapp" && (
        <>
          <Typography color="text.secondary" sx={{ mb: 2 }}>{t("admin.waHint")}</Typography>
          <SplitView orders={onWhatsapp} hint={t("admin.waitingConfirm")} hintColor="#9fdcb7" Form={OutcomeForm} />
        </>
      )}
      {tab === "all" && <AllOrders />}
    </>
  );
}
