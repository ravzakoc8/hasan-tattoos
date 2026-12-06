/* =====================================================================
   ADMİN · FLASH STOK (/admin/flash)
   Hocanın 5. maddesindeki iki sekme burada:
     - ÜRÜN EKLEME: sağdaki formla görsel + isim + adet
     - STOK ADEDİ DEĞİŞTİRME: tablodaki − / + butonları
   Randevu onaylanınca (Siparişler → Anlaştık) stok otomatik 1 azalır.
   Adet 0 olunca sitede "Tükendi" görünür ve sipariş verilemez.
   ===================================================================== */
import { useState } from "react";
import {
  Alert, Box, Button, IconButton, Paper, Stack, Table, TableBody, TableCell, TableContainer,
  TableHead, TableRow, TextField, Typography
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import UploadIcon from "@mui/icons-material/UploadOutlined";
import { useData } from "../../context/DataContext.jsx";
import { useLanguage } from "../../i18n/LanguageContext.jsx";
import { shrinkImage, STATUS_COLORS } from "../../utils/helpers.js";
import { colors } from "../../theme.js";

export default function AdminFlash() {
  const { flashes, addFlash, changeStock, removeFlash } = useData();
  const { t, formatDate } = useLanguage();

  // Yeni ürün formu
  const [img, setImg] = useState(null);
  const [name, setName] = useState("");
  const [stock, setStock] = useState(1);
  const [error, setError] = useState("");

  async function pickImage(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImg(await shrinkImage(file));
    if (!name) setName(file.name.replace(/\.[^.]+$/, ""));     // dosya adını varsayılan isim yap
  }

  function handleAdd(e) {
    e.preventDefault();
    if (!img || !name.trim() || Number(stock) < 1) { setError(t("fl.addError")); return; }
    addFlash({ name: name.trim(), img, stock: Number(stock) });
    setImg(null); setName(""); setStock(1); setError("");
  }

  const inStock = flashes.filter((f) => f.stock > 0).length;
  const stats = [["fl.designs", flashes.length, "#fff"], ["fl.inStock", inStock, "#9fdcb7"], ["fl.soldOut", flashes.length - inStock, "#d8cccb"]];

  return (
    <>
      <Typography variant="h1">{t("fl.title")}</Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>{t("fl.sub")}</Typography>

      {/* Özet kutuları */}
      <Box sx={{ display: "grid", gridTemplateColumns: { xs: "1fr", sm: "repeat(3, 1fr)" }, gap: 1.75, mb: 3 }}>
        {stats.map(([k, n, c]) => (
          <Paper key={k} sx={{ p: 2.25 }}>
            <Typography color="text.secondary">{t(k)}</Typography>
            <Typography sx={{ fontSize: 34, fontWeight: 700, color: c }}>{n}</Typography>
          </Paper>
        ))}
      </Box>

      <Box sx={{ display: "flex", flexWrap: "wrap", gap: 2.75, alignItems: "flex-start" }}>
        {/* Stok tablosu */}
        <TableContainer component={Paper} sx={{ flex: "3 1 520px", minWidth: 0 }}>
          <Table sx={{ minWidth: 560 }}>
            <TableHead>
              <TableRow>
                {["fl.design", "fl.added", "fl.stock", "fl.status"].map((k) => (
                  <TableCell key={k} sx={{ color: "text.secondary", textTransform: "uppercase", fontSize: 14 }}>{t(k)}</TableCell>
                ))}
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {flashes.map((f) => {
                const sold = f.stock === 0;
                const c = sold ? STATUS_COLORS.cancelled : STATUS_COLORS.completed;
                return (
                  <TableRow key={f.id}>
                    <TableCell>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <img src={f.img} alt="" style={{ width: 54, height: 54, borderRadius: 14, objectFit: "cover", background: "#f1e8e2" }}
                          onError={(e) => (e.currentTarget.style.visibility = "hidden")} />
                        <b>{f.name}</b>
                      </Box>
                    </TableCell>
                    <TableCell sx={{ color: "text.secondary" }}>{formatDate(f.added)}</TableCell>
                    <TableCell>
                      {/* Stok adedi değiştirme */}
                      <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
                        <IconButton aria-label="−1" size="small" onClick={() => changeStock(f.id, -1)} disabled={sold} sx={{ border: "1px solid #8a4a58" }}><RemoveIcon fontSize="small" /></IconButton>
                        <Typography sx={{ width: 28, textAlign: "center", fontWeight: 700, fontSize: 18 }}>{f.stock}</Typography>
                        <IconButton aria-label="+1" size="small" onClick={() => changeStock(f.id, +1)} sx={{ border: "1px solid #8a4a58" }}><AddIcon fontSize="small" /></IconButton>
                      </Stack>
                    </TableCell>
                    <TableCell>
                      <Box component="span" sx={{ px: 1.5, py: 0.5, borderRadius: 999, bgcolor: c.bg, color: c.fg, fontSize: 14, fontWeight: 700 }}>
                        {sold ? t("fl.soldOut") : t("fl.inStock")}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <IconButton aria-label="Delete" onClick={() => removeFlash(f.id)} sx={{ color: "text.secondary" }}><DeleteOutlineIcon /></IconButton>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Ürün ekleme formu */}
        <Paper component="form" onSubmit={handleAdd} noValidate sx={{ flex: "1 1 280px", p: 2.75, bgcolor: colors.wine }}>
          <Typography variant="h2" sx={{ fontSize: 44, mb: 2 }}>{t("fl.add")}</Typography>
          <Stack spacing={2}>
            <Button component="label" variant="outlined" color="inherit" startIcon={<UploadIcon />} sx={{ borderStyle: "dashed", borderRadius: 4, py: 3 }}>
              {t("fl.upload")}
              <input type="file" accept="image/*" hidden onChange={pickImage} />
            </Button>
            {img && <img src={img} alt="" style={{ width: 96, height: 96, objectFit: "cover", borderRadius: 12 }} />}
            <TextField label={t("fl.name")} value={name} onChange={(e) => setName(e.target.value)} />
            <TextField type="number" label={t("fl.qty")} helperText={t("fl.qtyHint")} value={stock}
              onChange={(e) => setStock(e.target.value)} slotProps={{ htmlInput: { min: 1 } }} />
            <Typography variant="body2" color="text.secondary">{t("fl.addHint")}</Typography>
            {error && <Alert severity="error">{error}</Alert>}
            <Button type="submit" variant="contained">{t("fl.addBtn")}</Button>
          </Stack>
        </Paper>
      </Box>
    </>
  );
}
