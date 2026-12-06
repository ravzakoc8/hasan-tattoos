/* =====================================================================
   ADMİN DÜZENLEME PENCERESİ
   Kalem ikonuna basınca açılır. "fields" listesindeki her yazı için bir
   kutu gösterir; Kaydet'e basınca hepsini useSiteText().save ile kaydeder.
   ===================================================================== */
import { useEffect, useState } from "react";
import { Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, Stack, TextField } from "@mui/material";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import { useLanguage } from "../../i18n/LanguageContext.jsx";
import useSiteText from "./useSiteText.js";

export default function EditButton({ fields }) {
  const { t } = useLanguage();
  const { text, save } = useSiteText();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState({});

  // Pencere her açıldığında kutuları güncel yazılarla doldur
  useEffect(() => {
    if (open) setValues(Object.fromEntries(fields.map((k) => [k, text(k)])));
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  function handleSave() {
    fields.forEach((k) => save(k, values[k].trim()));
    setOpen(false);
  }

  return (
    <>
      <IconButton className="round-btn" aria-label={t("edit.title")} onClick={() => setOpen(true)}>
        <EditOutlinedIcon />
      </IconButton>
      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="sm">
        <DialogTitle>{t("edit.title")}</DialogTitle>
        <DialogContent>
          <Stack spacing={2} sx={{ pt: 1 }}>
            {fields.map((k) => (
              <TextField key={k} label={t("edit." + k)} value={values[k] ?? ""}
                multiline={(values[k] ?? "").length > 60} minRows={4}
                onChange={(e) => setValues({ ...values, [k]: e.target.value })} />
            ))}
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button variant="outlined" color="inherit" onClick={() => setOpen(false)}>{t("edit.cancel")}</Button>
          <Button variant="contained" onClick={handleSave}>{t("edit.save")}</Button>
        </DialogActions>
      </Dialog>
    </>
  );
}
