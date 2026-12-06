/* EN | TR düğmesi — seçili dilin altı çizili */
import { Box, ButtonBase } from "@mui/material";
import { useLanguage } from "../i18n/LanguageContext.jsx";

export default function LanguageSwitch({ fontSize = 16 }) {
  const { lang, setLang } = useLanguage();

  const item = (code) => (
    <ButtonBase
      onClick={() => setLang(code)}
      aria-pressed={lang === code}
      sx={{
        font: "inherit", px: 0.5, color: lang === code ? "#fff" : "text.secondary",
        textDecoration: lang === code ? "underline" : "none", textUnderlineOffset: 3
      }}
    >
      {code.toUpperCase()}
    </ButtonBase>
  );

  return (
    <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, fontSize, color: "text.secondary" }}>
      {item("en")}<span aria-hidden="true">|</span>{item("tr")}
    </Box>
  );
}
