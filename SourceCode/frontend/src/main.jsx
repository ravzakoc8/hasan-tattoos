/* =====================================================================
   UYGULAMANIN BAŞLANGIÇ NOKTASI
   index.html'deki <div id="root"> içine React uygulamasını yerleştirir.
   Dıştan içe sarmalayıcılar (Provider):
     ThemeProvider    → MUI temasını (renkler, fontlar) bütün bileşenlere verir
     BrowserRouter    → adres çubuğuna göre sayfa değiştirme (/order, /admin...)
     LanguageProvider → EN / TR
     AuthProvider     → kim giriş yaptı
     DataProvider     → siparişler, ürünler, mesajlar
   ===================================================================== */
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";

import theme from "./theme.js";
import { LanguageProvider } from "./i18n/LanguageContext.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { DataProvider } from "./context/DataContext.jsx";
import App from "./App.jsx";
import "./styles/global.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ThemeProvider theme={theme}>
      {/* CssBaseline: tarayıcıların varsayılan boşluklarını sıfırlar, arka planı temadan alır */}
      <CssBaseline />
      <BrowserRouter>
        <LanguageProvider>
          <AuthProvider>
            <DataProvider>
              <App />
            </DataProvider>
          </AuthProvider>
        </LanguageProvider>
      </BrowserRouter>
    </ThemeProvider>
  </StrictMode>
);
