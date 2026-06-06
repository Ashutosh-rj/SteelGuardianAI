import { createTheme, type ThemeOptions } from "@mui/material/styles";

const shared: ThemeOptions = {
  typography: {
    fontFamily: '"Inter", -apple-system, BlinkMacSystemFont, sans-serif',
    h1: { fontWeight: 800, fontSize: "2.25rem", letterSpacing: "-0.02em" },
    h2: { fontWeight: 700, fontSize: "1.75rem", letterSpacing: "-0.01em" },
    h3: { fontWeight: 700, fontSize: "1.5rem" },
    h4: { fontWeight: 600, fontSize: "1.25rem" },
    h5: { fontWeight: 600, fontSize: "1.1rem" },
    h6: { fontWeight: 600, fontSize: "1rem" },
    subtitle1: { fontWeight: 500, fontSize: "0.95rem" },
    subtitle2: { fontWeight: 500, fontSize: "0.85rem", letterSpacing: "0.02em" },
    body1: { fontSize: "0.9rem", lineHeight: 1.6 },
    body2: { fontSize: "0.8rem", lineHeight: 1.5 },
    button: { fontWeight: 600, textTransform: "none" as const, letterSpacing: "0.01em" },
  },
  shape: { borderRadius: 12 },
};

export const darkTheme = createTheme({
  ...shared,
  palette: {
    mode: "dark",
    primary: { main: "#00D4FF", light: "#5CE1FF", dark: "#009ECB" },
    secondary: { main: "#7C4DFF", light: "#B388FF", dark: "#5E35B1" },
    error: { main: "#FF5252", light: "#FF8A80" },
    warning: { main: "#FFB74D", light: "#FFE0B2" },
    success: { main: "#69F0AE", light: "#B9F6CA" },
    info: { main: "#40C4FF", light: "#80D8FF" },
    background: { default: "#0a0e1a", paper: "#111827" },
    text: { primary: "#e2e8f0", secondary: "#94a3b8" },
    divider: "rgba(255,255,255,0.08)",
  },
  components: {
    MuiCssBaseline: { styleOverrides: { body: { backgroundColor: "#0a0e1a" } } },
    MuiCard: { styleOverrides: { root: { background: "rgba(15,23,42,0.7)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.08)", boxShadow: "0 8px 32px rgba(0,0,0,0.3)", transition: "transform 0.2s ease, box-shadow 0.2s ease", "&:hover": { transform: "translateY(-2px)", boxShadow: "0 12px 40px rgba(0,0,0,0.4), 0 0 20px rgba(0,212,255,0.05)" } } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none", background: "rgba(15,23,42,0.7)", backdropFilter: "blur(16px)", border: "1px solid rgba(255,255,255,0.08)" } } },
    MuiButton: { styleOverrides: { containedPrimary: { background: "linear-gradient(135deg, #00D4FF 0%, #7C4DFF 100%)", color: "#ffffff", fontWeight: 600, boxShadow: "0 4px 15px rgba(0,212,255,0.3)", "&:hover": { background: "linear-gradient(135deg, #5CE1FF 0%, #B388FF 100%)", boxShadow: "0 6px 20px rgba(0,212,255,0.4)" } }, outlined: { borderColor: "rgba(255,255,255,0.15)", "&:hover": { borderColor: "#00D4FF", background: "rgba(0,212,255,0.05)" } } } },
    MuiChip: { styleOverrides: { root: { fontWeight: 500, fontSize: "0.75rem" }, colorError: { background: "rgba(255,82,82,0.15)", color: "#FF8A80" }, colorWarning: { background: "rgba(255,183,77,0.15)", color: "#FFE0B2" }, colorSuccess: { background: "rgba(105,240,174,0.15)", color: "#B9F6CA" }, colorInfo: { background: "rgba(64,196,255,0.15)", color: "#80D8FF" } } },
    MuiTooltip: { styleOverrides: { tooltip: { background: "rgba(15,23,42,0.95)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.1)", fontSize: "0.78rem", borderRadius: 8 } } },
    MuiTextField: { styleOverrides: { root: { "& .MuiOutlinedInput-root": { "& fieldset": { borderColor: "rgba(255,255,255,0.12)" }, "&:hover fieldset": { borderColor: "rgba(0,212,255,0.4)" }, "&.Mui-focused fieldset": { borderColor: "#00D4FF" } } } } },
  },
});

export const lightTheme = createTheme({
  ...shared,
  palette: {
    mode: "light",
    primary: { main: "#0097A7", light: "#00BCD4", dark: "#006064" },
    secondary: { main: "#5E35B1", light: "#7C4DFF", dark: "#4527A0" },
    error: { main: "#D32F2F" },
    warning: { main: "#F57C00" },
    success: { main: "#2E7D32" },
    info: { main: "#0288D1" },
    background: { default: "#f5f7fa", paper: "#ffffff" },
    text: { primary: "#1e293b", secondary: "#64748b" },
    divider: "rgba(0,0,0,0.08)",
  },
  components: {
    MuiCard: { styleOverrides: { root: { background: "rgba(255,255,255,0.85)", backdropFilter: "blur(10px)", border: "1px solid rgba(0,0,0,0.06)", boxShadow: "0 4px 20px rgba(0,0,0,0.06)" } } },
    MuiPaper: { styleOverrides: { root: { backgroundImage: "none", background: "rgba(255,255,255,0.9)", backdropFilter: "blur(10px)", border: "1px solid rgba(0,0,0,0.06)" } } },
    MuiButton: { styleOverrides: { containedPrimary: { background: "linear-gradient(135deg, #0097A7 0%, #5E35B1 100%)", color: "#ffffff", fontWeight: 600 } } },
  },
});

export function getTheme(mode: "dark" | "light") {
  return mode === "dark" ? darkTheme : lightTheme;
}
