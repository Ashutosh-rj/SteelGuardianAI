import React, { type ReactNode } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { AppBar, Avatar, Badge, Box, Drawer, IconButton, List, ListItemButton, ListItemIcon, ListItemText, Toolbar, Tooltip, Typography, useMediaQuery, useTheme } from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import MonitorHeartIcon from "@mui/icons-material/MonitorHeart";
import ChatIcon from "@mui/icons-material/Chat";
import InsightsIcon from "@mui/icons-material/Insights";
import BuildIcon from "@mui/icons-material/Build";
import AccountTreeIcon from "@mui/icons-material/AccountTree";
import NotificationsIcon from "@mui/icons-material/Notifications";
import MenuIcon from "@mui/icons-material/Menu";
import DarkModeIcon from "@mui/icons-material/DarkMode";
import LightModeIcon from "@mui/icons-material/LightMode";
import FiberManualRecordIcon from "@mui/icons-material/FiberManualRecord";
import ShieldIcon from "@mui/icons-material/Shield";
import { useStore } from "@/store/useStore";
import { useWebSocket } from "@/hooks/useWebSocket";

const DRAWER_WIDTH = 260;
const NAV_ITEMS = [
  { path: "/", label: "Dashboard", icon: <DashboardIcon /> },
  { path: "/monitoring", label: "Monitoring", icon: <MonitorHeartIcon /> },
  { path: "/chat", label: "AI Copilot", icon: <ChatIcon /> },
  { path: "/predictions", label: "Predictions", icon: <InsightsIcon /> },
  { path: "/maintenance", label: "Maintenance", icon: <BuildIcon /> },
  { path: "/explainability", label: "Explainability", icon: <AccountTreeIcon /> },
];

export default function AppLayout({ children }: { children: ReactNode }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("md"));
  const location = useLocation();
  const sidebarOpen = useStore((s) => s.sidebarOpen);
  const toggleSidebar = useStore((s) => s.toggleSidebar);
  const themeMode = useStore((s) => s.themeMode);
  const toggleTheme = useStore((s) => s.toggleTheme);
  const alerts = useStore((s) => s.alerts);
  const { isConnected } = useWebSocket(`${window.location.protocol === "https:" ? "wss" : "ws"}://${window.location.host}/ws`);
  const unresolvedCount = alerts.filter((a) => !a.resolvedAt).length;

  const drawerContent = (
    <Box sx={{ height: "100%", display: "flex", flexDirection: "column", background: theme.palette.mode === "dark" ? "rgba(15,23,42,0.95)" : "rgba(255,255,255,0.95)", backdropFilter: "blur(20px)" }}>
      <Box sx={{ px: 2.5, py: 3, display: "flex", alignItems: "center", gap: 1.5, borderBottom: `1px solid ${theme.palette.divider}` }}>
        <ShieldIcon sx={{ fontSize: 32, color: "primary.main" }} />
        <Box>
          <Typography variant="h6" sx={{ fontWeight: 800, lineHeight: 1.1, fontSize: "1rem" }}>SteelGuardian</Typography>
          <Typography variant="caption" sx={{ color: "text.secondary", letterSpacing: 1 }}>AI PLATFORM</Typography>
        </Box>
      </Box>
      <List sx={{ flex: 1, px: 1.5, py: 2 }}>
        {NAV_ITEMS.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <ListItemButton key={item.path} component={NavLink} to={item.path} onClick={() => isMobile && toggleSidebar()}
              sx={{ borderRadius: 2, mb: 0.5, px: 2, py: 1.2, color: isActive ? "primary.main" : "text.secondary", background: isActive ? "rgba(0,212,255,0.08)" : "transparent", border: isActive ? "1px solid rgba(0,212,255,0.15)" : "1px solid transparent", "&:hover": { background: "rgba(0,212,255,0.05)", color: "primary.main" }, transition: "all 0.2s ease" }}>
              <ListItemIcon sx={{ minWidth: 36, color: isActive ? "primary.main" : "text.secondary" }}>{item.icon}</ListItemIcon>
              <ListItemText primary={item.label} primaryTypographyProps={{ fontWeight: isActive ? 600 : 400, fontSize: "0.88rem" }} />
              {isActive && <Box sx={{ width: 4, height: 20, borderRadius: 2, background: "linear-gradient(180deg, #00D4FF, #7C4DFF)" }} />}
            </ListItemButton>
          );
        })}
      </List>
      <Box sx={{ px: 2.5, py: 2, borderTop: `1px solid ${theme.palette.divider}`, display: "flex", alignItems: "center", gap: 1 }}>
        <FiberManualRecordIcon sx={{ fontSize: 10, color: isConnected ? "success.main" : "error.main", animation: isConnected ? "pulse 2s infinite" : "none" }} />
        <Typography variant="caption" color="text.secondary">{isConnected ? "Live Connected" : "Reconnecting..."}</Typography>
      </Box>
    </Box>
  );

  return (
    <Box sx={{ display: "flex", minHeight: "100vh" }}>
      {isMobile ? (
        <Drawer open={sidebarOpen} onClose={toggleSidebar} sx={{ "& .MuiDrawer-paper": { width: DRAWER_WIDTH, border: "none" } }}>{drawerContent}</Drawer>
      ) : (
        <Drawer variant="persistent" open={sidebarOpen} sx={{ width: sidebarOpen ? DRAWER_WIDTH : 0, flexShrink: 0, transition: "width 0.3s ease", "& .MuiDrawer-paper": { width: DRAWER_WIDTH, border: "none", borderRight: `1px solid ${theme.palette.divider}` } }}>{drawerContent}</Drawer>
      )}
      <Box sx={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <AppBar position="sticky" elevation={0} sx={{ background: theme.palette.mode === "dark" ? "rgba(10,14,26,0.85)" : "rgba(245,247,250,0.85)", backdropFilter: "blur(20px)", borderBottom: `1px solid ${theme.palette.divider}` }}>
          <Toolbar sx={{ gap: 1 }}>
            <IconButton onClick={toggleSidebar} edge="start" color="inherit"><MenuIcon /></IconButton>
            <Typography variant="h6" sx={{ fontWeight: 600, flex: 1, fontSize: "1rem", color: "text.primary" }}>{NAV_ITEMS.find((n) => n.path === location.pathname)?.label ?? "SteelGuardian"}</Typography>
            <Tooltip title={`Switch to ${themeMode === "dark" ? "light" : "dark"} mode`}><IconButton onClick={toggleTheme} sx={{ color: "text.secondary" }}>{themeMode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}</IconButton></Tooltip>
            <Tooltip title="Alerts"><IconButton sx={{ color: "text.secondary" }}><Badge badgeContent={unresolvedCount} color="error" max={99}><NotificationsIcon /></Badge></IconButton></Tooltip>
            <Avatar sx={{ width: 34, height: 34, bgcolor: "primary.main", fontSize: "0.85rem", fontWeight: 700, cursor: "pointer" }}>SG</Avatar>
          </Toolbar>
        </AppBar>
        <Box component="main" sx={{ flex: 1, p: { xs: 2, sm: 3 }, overflow: "auto" }}>{children}</Box>
      </Box>
    </Box>
  );
}
