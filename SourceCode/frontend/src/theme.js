/* =====================================================================
   MATERIAL UI TEMASI
   ---------------------------------------------------------------------
   Figma'dan aldığımız renk, font ve köşe değerlerini burada bir kere
   tanımlıyoruz. MUI'nin bütün bileşenleri (Button, TextField, Dialog,
   Tabs...) bu değerleri otomatik kullanıyor. Bir rengi değiştirmek
   istersen sadece bu dosyayı değiştirmen yeterli.
   ===================================================================== */
import { createTheme } from "@mui/material/styles";

// Figma'dan okunan renkler
export const colors = {
  black: "#0e0405",
  panel: "#351019",        // sohbet kutuları ve paneller
  wine: "#4d1524",         // üst menü, admin menüsü
  workBg: "#48121b",       // My Work arka planı
  bubbleIn: "#702337",     // gelen mesaj balonu
  bubbleOut: "#a34a50",    // giden mesaj balonu
  red: "#b90808",          // bildirim noktası
  pink: "#ecccce",         // ikincil yazı rengi
  border: "rgba(255,255,255,0.22)"
};

const theme = createTheme({
  palette: {
    mode: "dark",
    primary: { main: "#ffffff", contrastText: "#0a0a0a" },  // beyaz buton, siyah yazı (Book now gibi)
    secondary: { main: colors.bubbleIn },
    error: { main: "#ff8a8a" },
    success: { main: "#7cc49a" },
    background: { default: colors.black, paper: colors.panel },
    text: { primary: "#ffffff", secondary: colors.pink },
    divider: colors.border
  },
  typography: {
    fontFamily: "'Cormorant Garamond', serif",
    fontWeightRegular: 600,
    fontSize: 16,
    // h1–h3: el yazısı başlıklar (Italianno)
    h1: { fontFamily: "'Italianno', cursive", fontWeight: 400, fontSize: "5.2rem", lineHeight: 1 },
    h2: { fontFamily: "'Italianno', cursive", fontWeight: 400, fontSize: "3.4rem", lineHeight: 1 },
    h3: { fontFamily: "'Cormorant Garamond', serif", fontWeight: 700, fontSize: "1.6rem" },
    button: { textTransform: "none", fontWeight: 700, fontSize: "1.05rem" }
  },
  shape: { borderRadius: 14 },
  components: {
    // Butonlar: Figma'daki gibi hap (pill) şeklinde
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: { root: { borderRadius: 999, minHeight: 44, paddingInline: 22 } }
    },
    // Paneller: sohbet kutusundaki ince açık kenarlık ve yuvarlak köşe
    MuiPaper: {
      styleOverrides: { root: { backgroundImage: "none", border: `1px solid ${colors.border}`, borderRadius: 22 } }
    },
    // Form kutuları: siyah içi, bordo kenarlık
    MuiOutlinedInput: {
      styleOverrides: {
        root: { backgroundColor: "#000", borderRadius: 14 },
        notchedOutline: { borderColor: "#6b3040" }
      }
    },
    MuiChip: { styleOverrides: { root: { fontWeight: 700 } } },
    MuiTab: { styleOverrides: { root: { textTransform: "none", fontWeight: 700, fontSize: "1.05rem" } } },
    MuiMenu: { styleOverrides: { paper: { border: "1px solid #fff" } } },
    MuiDialog: { styleOverrides: { paper: { border: "1px solid #fff" } } }
  }
});

export default theme;
