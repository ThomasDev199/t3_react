import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Avatar, Box, Button, Container, Divider, Drawer, IconButton, Pagination, Paper, Popover, Snackbar, Stack, Typography } from '@mui/material';
import { Close, HelpCenterOutlined, Logout, Menu as MenuIcon, NotificationsNone } from '@mui/icons-material';
import { Brand, ThemeToggle } from '../components/shared/Brand';
import { PageSkeleton } from '../components/PageSkeleton';
import { SectionContent } from '../components/dashboard/SectionContent';
import { navItems } from '../data/dashboardData';

function Dashboard({ user, onLogout, onLogin, dark, onToggleTheme }) {
  const [section, setSection] = useState("Resumen");
  const [sectionLoading, setSectionLoading] = useState(true);
  const [notification, setNotification] = useState("");
  const [notifications, setNotifications] = useState(() => { try { return JSON.parse(localStorage.getItem("norte-notifications")) || []; } catch { return []; } });
  const [notificationAnchor, setNotificationAnchor] = useState(null);
  const [notificationPage, setNotificationPage] = useState(1);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [balance, setBalance] = useState(() => { const stored = localStorage.getItem("norte-balance"); return stored === null ? 8450320 : Number(stored); });
  const [ledger, setLedger] = useState(() => { try { return JSON.parse(localStorage.getItem("norte-ledger")) || []; } catch { return []; } });
  const [savingsBalance, setSavingsBalance] = useState(() => { const stored = localStorage.getItem("norte-savings"); return stored === null ? 1250000 : Number(stored); });
  useEffect(() => {
    setSectionLoading(true);
    const timer = window.setTimeout(() => setSectionLoading(false), 520);
    return () => window.clearTimeout(timer);
  }, [section]);
  const userName = user.full_name || user.email.split("@")[0];
  const navigate = (label) => setSection(navItems.some((item) => item.label === label) ? label : "Resumen");
  const handleAction = (target) => setSection(navItems.some((item) => item.label === target) ? target : "Resumen");
  const addLedgerEntry = (entry) => {
    setLedger((current) => { const next = [entry, ...current]; localStorage.setItem("norte-ledger", JSON.stringify(next)); return next; });
    const notice = { id: entry.id, message: `${entry.type === "income" ? "Ingreso" : entry.type === "saving" ? "Movimiento de ahorro" : "Transferencia"}: ${entry.name} · $${Number(entry.amount).toLocaleString("es-CO")} COP`, date: entry.date };
    setNotifications((current) => { const next = [notice, ...current]; localStorage.setItem("norte-notifications", JSON.stringify(next)); return next; });
    setNotification(notice.message);
  };
  const applyTransfer = (item) => { const nextBalance = Math.max(0, balance - item.amount); setBalance(nextBalance); localStorage.setItem("norte-balance", String(nextBalance)); addLedgerEntry({ id: item.id, name: item.name, concept: item.concept, amount: item.amount, type: "expense", date: item.date }); };
  const applyDeposit = (item) => { const nextBalance = balance + item.amount; setBalance(nextBalance); localStorage.setItem("norte-balance", String(nextBalance)); addLedgerEntry({ id: item.id, name: item.source, concept: "Depósito a cuenta", amount: item.amount, type: "income", date: item.date }); };
  const addSavings = (amount) => { setBalance((current) => { const next = current - amount; localStorage.setItem("norte-balance", String(next)); return next; }); setSavingsBalance((current) => { const next = current + amount; localStorage.setItem("norte-savings", String(next)); return next; }); addLedgerEntry({ id: `NS-${Date.now()}`, name: "Aporte a meta de ahorro", concept: "Viaje a la costa", amount, type: "saving", date: new Date().toLocaleString("es-CO") }); };
  const withdrawSavings = (amount) => { setSavingsBalance((current) => { const next = current - amount; localStorage.setItem("norte-savings", String(next)); return next; }); setBalance((current) => { const next = current + amount; localStorage.setItem("norte-balance", String(next)); return next; }); addLedgerEntry({ id: `NW-${Date.now()}`, name: "Retiro de ahorro", concept: "Viaje a la costa", amount, type: "income", date: new Date().toLocaleString("es-CO") }); };
  const notificationPages = Math.ceil(notifications.length / 4);
  const visibleNotifications = notifications.slice((notificationPage - 1) * 4, notificationPage * 4);
  const selectSection = (label) => { navigate(label); setMobileMenuOpen(false); };
  return <Box className="dashboard-shell"><Drawer className="mobile-nav-drawer" anchor="left" open={mobileMenuOpen} onClose={() => setMobileMenuOpen(false)}><Box className="mobile-drawer-content"><Stack direction="row" justifyContent="space-between" alignItems="center" className="mobile-drawer-heading"><Brand /><IconButton aria-label="Cerrar menú" onClick={() => setMobileMenuOpen(false)}><Close /></IconButton></Stack><Typography className="side-caption">MENÚ PRINCIPAL</Typography><Stack spacing={.5}>{navItems.map((item) => <Button key={item.label} className={`side-link ${section === item.label ? "active" : ""}`} startIcon={item.icon} onClick={() => selectSection(item.label)}>{item.label}</Button>)}</Stack><Button className="side-link logout-link" startIcon={<Logout />} onClick={onLogout}>Cerrar sesión</Button></Box></Drawer><Box component="aside" className="sidebar"><Box className="side-brand"><Brand /></Box><Typography className="side-caption">MENÚ PRINCIPAL</Typography><Stack spacing={.5}>{navItems.map((item) => <Button key={item.label} className={`side-link ${section === item.label ? "active" : ""}`} startIcon={item.icon} onClick={() => navigate(item.label)}>{item.label}</Button>)}</Stack><Box className="sidebar-bottom"><Paper elevation={0} className="help-card"><Box className="help-icon"><HelpCenterOutlined /></Box><Typography fontWeight={700} fontSize={14} mt={1.5}>¿Necesitas ayuda?</Typography><Typography fontSize={12} color="text.secondary" mt={.5}>Estamos aquí para acompañarte.</Typography><Button size="small" className="help-link" onClick={() => navigate("Ayuda")}>Habla con nosotros →</Button></Paper><Button className="side-link logout-link" startIcon={<Logout />} onClick={onLogout}>Cerrar sesión</Button></Box></Box>
    <Box component="main" className="dashboard-main"><Box className="topbar"><IconButton className="mobile-menu-button" aria-label="Abrir menú" onClick={() => setMobileMenuOpen(true)}><MenuIcon /></IconButton><Box className="mobile-brand"><Brand /></Box><Typography className="breadcrumb">Mi espacio <span>/</span> {section}</Typography><Stack direction="row" spacing={1.2} alignItems="center"><ThemeToggle dark={dark} onToggle={onToggleTheme} /><IconButton className="notification-button" aria-label="Ver notificaciones" onClick={(event) => { setNotificationAnchor(event.currentTarget); setNotificationPage(1); }}><NotificationsNone />{notifications.length > 0 && <span className="notification-dot" />}</IconButton><Divider orientation="vertical" flexItem /><Avatar className="user-avatar">{userName[0]}</Avatar><Box className="user-info"><Typography fontWeight={700} fontSize={13}>{userName}</Typography><Typography color="text.secondary" fontSize={11}>Cuenta personal</Typography></Box><IconButton size="small" onClick={onLogout}><Logout fontSize="small" /></IconButton></Stack></Box>
      <Container maxWidth="lg" className="dashboard-content"><AnimatePresence mode="wait">{sectionLoading ? <motion.div key="section-skeleton" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><PageSkeleton /></motion.div> : <SectionContent key={section} section={section} userName={userName} onLogin={handleAction} balance={balance} ledger={ledger} savingsBalance={savingsBalance} onTransferComplete={applyTransfer} onDeposit={applyDeposit} onSave={addSavings} onWithdraw={withdrawSavings} />}</AnimatePresence></Container><Popover open={Boolean(notificationAnchor)} anchorEl={notificationAnchor} onClose={() => setNotificationAnchor(null)} anchorOrigin={{ vertical: "bottom", horizontal: "right" }} transformOrigin={{ vertical: "top", horizontal: "right" }}><Box className="notification-popover"><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography fontWeight={700}>Notificaciones</Typography><Typography color="text.secondary" fontSize={11}>{notifications.length}</Typography></Stack>{visibleNotifications.length ? visibleNotifications.map((item) => <Box className="notification-item" key={item.id}><Typography fontSize={12}>{item.message}</Typography><Typography color="text.secondary" fontSize={10} mt={.5}>{item.date}</Typography></Box>) : <Typography color="text.secondary" fontSize={12} py={2}>No tienes notificaciones todavía.</Typography>}{notificationPages > 1 && <Pagination size="small" count={notificationPages} page={notificationPage} onChange={(_, page) => setNotificationPage(page)} />}</Box></Popover><Snackbar open={Boolean(notification)} autoHideDuration={4500} onClose={() => setNotification("")} message={notification} /></Box></Box>;
}

export { Dashboard };
