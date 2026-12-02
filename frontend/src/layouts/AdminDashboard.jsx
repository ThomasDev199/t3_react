import { useCallback, useEffect, useMemo, useState } from "react";
import { Alert, Avatar, Box, Button, CircularProgress, Container, Dialog, DialogActions, DialogContent, DialogTitle, FormControl, FormControlLabel, InputAdornment, InputLabel, MenuItem, Paper, Select, Stack, Switch, Table, TableBody, TableCell, TableHead, TableRow, TextField, Tooltip, Typography } from "@mui/material";
import { CalendarMonth, CheckCircleOutlineOutlined, EditOutlined, FileDownloadOutlined, Groups, History, Logout, PersonAddAlt1, PeopleAlt, Refresh, Search, ShieldOutlined, TrendingUp } from "@mui/icons-material";
import { Brand, ThemeToggle } from "../components/shared/Brand";
import { adminApi } from "../services/api";

const numberFormat = new Intl.NumberFormat("es-CO");
const dateFormat = new Intl.DateTimeFormat("es-CO", { day: "2-digit", month: "short", year: "numeric" });

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : dateFormat.format(date);
}

function AdminDashboard({ user, token, onLogout, dark, onToggleTheme }) {
  const [overview, setOverview] = useState(null);
  const [users, setUsers] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingUser, setEditingUser] = useState(null);
  const [editForm, setEditForm] = useState({ full_name: "", email: "", role: "client", is_active: true, verification_status: "pending", admin_note: "" });
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [auditOpen, setAuditOpen] = useState(false);
  const [auditRows, setAuditRows] = useState([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [createBusy, setCreateBusy] = useState(false);
  const [createForm, setCreateForm] = useState({ full_name: "", email: "", password: "", role: "client" });

  const loadData = useCallback(async ({ quiet = false } = {}) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const [nextOverview, nextUsers, nextAudit] = await Promise.all([adminApi.overview(token), adminApi.users(token), adminApi.audit(token)]);
      setOverview(nextOverview);
      setUsers(nextUsers);
      setAuditRows(nextAudit);
    } catch (loadError) {
      setError(loadError.message || "No fue posible cargar los datos administrativos.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [token]);

  useEffect(() => { loadData(); }, [loadData]);

  const filteredUsers = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("es");
    return users.filter((item) => {
      const matchesRole = ["all", "client", "admin"].includes(filter) ? filter === "all" || item.role === filter : filter === "active" ? item.is_active : filter === "suspended" ? !item.is_active : true;
      const matchesVerification = !["pending", "verified", "review"].includes(filter) || item.verification_status === filter;
      const matchesQuery = !normalizedQuery || `${item.full_name} ${item.email} ${item.id}`.toLocaleLowerCase("es").includes(normalizedQuery);
      return matchesRole && matchesVerification && matchesQuery;
    });
  }, [users, query, filter]);

  const sortedUsers = useMemo(() => [...filteredUsers].sort((a, b) => {
    if (sortBy === "name") return a.full_name.localeCompare(b.full_name, "es");
    if (sortBy === "email") return a.email.localeCompare(b.email, "es");
    return new Date(b.created_at) - new Date(a.created_at);
  }), [filteredUsers, sortBy]);
  const pagedUsers = useMemo(() => sortedUsers.slice(page * pageSize, (page + 1) * pageSize), [sortedUsers, page, pageSize]);
  const registrationsByDay = useMemo(() => Array.from({ length: 14 }, (_, index) => {
    const date = new Date();
    date.setDate(date.getDate() - (13 - index));
    const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    const count = users.filter((item) => {
      const created = new Date(item.created_at);
      const createdKey = [created.getFullYear(), String(created.getMonth() + 1).padStart(2, "0"), String(created.getDate()).padStart(2, "0")].join("-");
      return item.role === "client" && createdKey === key;
    }).length;
    return { date, count, label: new Intl.DateTimeFormat("es-CO", { day: "2-digit", month: "short" }).format(date) };
  }), [users]);
  const chartMax = Math.max(1, ...registrationsByDay.map((item) => item.count));

  useEffect(() => { setPage(0); }, [query, filter, pageSize]);

  const initials = user.full_name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "AD";
  const clientShare = overview?.total_users ? Math.round((overview.total_clients / overview.total_users) * 100) : 0;

  const beginEdit = (item) => {
    setEditingUser(item);
    setEditForm({ full_name: item.full_name, email: item.email, role: item.role, is_active: item.is_active, verification_status: item.verification_status, admin_note: item.admin_note || "" });
    setFeedback("");
  };

  const saveUser = async () => {
    setSaving(true);
    setFeedback("");
    try {
      const updated = await adminApi.updateUser(token, editingUser.id, editForm);
      setUsers((current) => current.map((item) => item.id === updated.id ? updated : item));
      setPage(0);
      setEditingUser(null);
      setFeedback(`Se actualizaron los datos de ${updated.full_name}.`);
      await loadData({ quiet: true });
    } catch (saveError) {
      setFeedback(saveError.message || "No fue posible guardar los cambios.");
    } finally {
      setSaving(false);
    }
  };

  const createAccount = async () => {
    setCreateBusy(true);
    try {
      await adminApi.createUser(token, createForm);
      setCreateOpen(false);
      setCreateForm({ full_name: "", email: "", password: "", role: "client" });
      setPage(0);
      setFeedback("Se creó la cuenta correctamente.");
      await loadData({ quiet: true });
    } catch (createError) {
      setFeedback(createError.message || "No fue posible crear la cuenta.");
    } finally {
      setCreateBusy(false);
    }
  };

  const exportUsers = () => {
    const columns = ["id", "full_name", "email", "role", "is_active", "verification_status", "created_at"];
    const csvCell = (value) => {
      const text = String(value ?? "");
      const safeText = /^[=+@\-\t\r]/.test(text) ? "'" + text : text;
      return '"' + safeText.replaceAll('"', '""') + '"';
    };
    const csv = [columns.join(","), ...sortedUsers.map((item) => columns.map((column) => csvCell(item[column])).join(","))].join("\r\n");
    const url = URL.createObjectURL(new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" }));
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "norte-usuarios-" + new Date().toISOString().slice(0, 10) + ".csv";
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const openAudit = async () => {
    setAuditOpen(true);
    setAuditLoading(true);
    try { setAuditRows(await adminApi.audit(token)); }
    catch (auditError) { setFeedback(auditError.message || "No se pudo cargar el historial."); }
    finally { setAuditLoading(false); }
  };

  const closeCreateDialog = () => {
    if (createBusy) return;
    setCreateOpen(false);
    setCreateForm({ full_name: "", email: "", password: "", role: "client" });
  };

  return <Box className="admin-shell">
    <Box component="header" className="admin-topbar">
      <Container maxWidth="xl" className="admin-topbar-inner">
        <Brand />
        <Stack direction="row" alignItems="center" spacing={{ xs: 1, sm: 1.5 }}>
          <Box className="admin-secure-label"><ShieldOutlined /><span>Entorno seguro</span></Box>
          <ThemeToggle dark={dark} onToggle={onToggleTheme} />
          <Box className="admin-profile"><Avatar className="admin-avatar">{initials}</Avatar><Box className="admin-user"><Typography fontWeight={700} fontSize={12}>{user.full_name}</Typography><Typography color="text.secondary" fontSize={11}>Administrador</Typography></Box></Box>
          <Button className="admin-logout" startIcon={<Logout />} onClick={onLogout}>Salir</Button>
        </Stack>
      </Container>
    </Box>

    <Container maxWidth="xl" className="admin-content">
      <Box className="admin-heading">
        <Box><Typography className="eyebrow">NORTE BANCO <span className="admin-eyebrow-separator">/</span> ADMINISTRACIÓN</Typography><Typography variant="h4">Panel de control</Typography><Typography color="text.secondary">Monitorea las cuentas y la actividad de tu plataforma.</Typography></Box>
        <Stack direction="row" spacing={1} className="admin-heading-actions"><Button className="admin-audit-button" variant="outlined" startIcon={<History />} onClick={openAudit}>Historial</Button><Button className="admin-refresh" variant="outlined" startIcon={refreshing ? <CircularProgress size={15} /> : <Refresh />} onClick={() => loadData({ quiet: true })} disabled={refreshing || loading}>{refreshing ? "Actualizando" : "Actualizar datos"}</Button></Stack>
      </Box>

      <Paper elevation={0} className="admin-welcome">
        <Box className="admin-welcome-copy"><Box className="admin-live"><span /> SISTEMA OPERATIVO</Box><Typography variant="h5">Hola, {user.full_name?.split(" ")[0] || "administrador"}</Typography><Typography>Este es el resumen de Norte Banco hasta ahora.</Typography></Box>
        <Box className="admin-welcome-meta"><Box className="admin-welcome-icon"><CheckCircleOutlineOutlined /></Box><Box><Typography>Acceso protegido</Typography><Typography>Sesión de administrador activa</Typography></Box></Box>
      </Paper>

      {error && <Alert severity="error" className="admin-error" action={<Button color="inherit" size="small" onClick={() => loadData({ quiet: true })}>Reintentar</Button>}>{error}</Alert>}
      {feedback && <Alert severity={feedback.startsWith("Se actualizaron") || feedback.startsWith("Se creó") ? "success" : "error"} className="admin-error" onClose={() => setFeedback("")}>{feedback}</Alert>}

      <Box className="admin-section-heading"><Box><Typography className="admin-section-kicker">VISTA GENERAL</Typography><Typography variant="h6">Indicadores principales</Typography></Box><Typography className="admin-updated"><CalendarMonth /> Últimos 30 días</Typography></Box>

      {loading ? <Box className="admin-loading"><CircularProgress /><Typography color="text.secondary">Cargando información...</Typography></Box> : <>
        <Box className="admin-stats">
          <Paper elevation={0} className="admin-stat admin-stat-primary"><Box className="admin-stat-top"><Box className="admin-stat-icon"><PeopleAlt /></Box><Typography className="admin-stat-tag">BASE DE USUARIOS</Typography></Box><Typography className="admin-stat-number">{numberFormat.format(overview?.total_users ?? 0)}</Typography><Typography className="admin-stat-label">Usuarios totales</Typography><Box className="admin-stat-bottom"><Groups /><span>Cuentas registradas</span></Box></Paper>
          <Paper elevation={0} className="admin-stat"><Box className="admin-stat-top"><Box className="admin-stat-icon green"><PersonAddAlt1 /></Box><Typography className="admin-stat-tag">CRECIMIENTO</Typography></Box><Typography className="admin-stat-number">{numberFormat.format(overview?.new_users_30_days ?? 0)}</Typography><Typography className="admin-stat-label">Nuevos clientes</Typography><Box className="admin-stat-bottom"><TrendingUp /><span>Registros en los últimos 30 días</span></Box></Paper>
          <Paper elevation={0} className="admin-stat"><Box className="admin-stat-top"><Box className="admin-stat-icon gold"><ShieldOutlined /></Box><Typography className="admin-stat-tag">REVISIÓN</Typography></Box><Typography className="admin-stat-number">{numberFormat.format(overview?.pending_verifications ?? 0)}</Typography><Typography className="admin-stat-label">Revisiones pendientes</Typography><Box className="admin-stat-bottom"><span>Estado interno asignado por el equipo</span></Box></Paper>
          <Paper elevation={0} className="admin-stat"><Box className="admin-stat-top"><Box className="admin-stat-icon"><CheckCircleOutlineOutlined /></Box><Typography className="admin-stat-tag">OPERACIÓN</Typography></Box><Typography className="admin-stat-number">{numberFormat.format(overview?.active_users ?? 0)}</Typography><Typography className="admin-stat-label">Cuentas activas</Typography><Box className="admin-stat-bottom"><span>{numberFormat.format(overview?.suspended_users ?? 0)} cuentas suspendidas</span></Box></Paper>
        </Box>

        <Paper elevation={0} className="admin-trend-card"><Box className="admin-trend-heading"><Box><Typography className="admin-section-kicker">ADQUISICIÓN</Typography><Typography fontWeight={700}>Altas de clientes</Typography><Typography color="text.secondary">Registros diarios de los últimos 14 días</Typography></Box><Typography className="admin-trend-total">{numberFormat.format(registrationsByDay.reduce((total, item) => total + item.count, 0))}<span> altas</span></Typography></Box><Box className="admin-trend-bars">{registrationsByDay.map((item) => <Tooltip key={item.label} title={item.label + ": " + item.count + " altas"}><Box className="admin-trend-column"><Box className="admin-trend-bar" style={{ height: Math.max(4, (item.count / chartMax) * 100) + "%" }} /><Typography>{item.label.split(" ")[0]}</Typography></Box></Tooltip>)}</Box></Paper>

        <Paper elevation={0} className="admin-composition">
          <Box className="admin-composition-heading"><Box><Typography fontWeight={700}>Composición de usuarios</Typography><Typography color="text.secondary">Distribución de cuentas por tipo de acceso</Typography></Box><Box className="admin-composition-total"><strong>{numberFormat.format(overview?.total_users ?? 0)}</strong><span>en total</span></Box></Box>
          <Box className="admin-progress-track"><Box style={{ width: `${clientShare}%` }} /></Box>
          <Box className="admin-legend"><span><i className="client-dot" />Clientes <strong>{numberFormat.format(overview?.total_clients ?? 0)}</strong></span><span><i className="admin-dot" />Administradores <strong>{numberFormat.format(overview?.total_admins ?? 0)}</strong></span><span className="admin-share">{clientShare}% clientes</span></Box>
        </Paper>

        <Paper elevation={0} className="admin-users-card">
          <Box className="admin-users-heading"><Box><Typography className="admin-section-kicker">DIRECTORIO</Typography><Typography fontWeight={700} fontSize={18}>Cuentas de usuario</Typography><Typography color="text.secondary" fontSize={12}>Consulta y filtra las cuentas registradas.</Typography></Box><Typography className="admin-count">{numberFormat.format(users.length)} {users.length === 1 ? "cuenta" : "cuentas"}</Typography></Box>
          <Stack direction="row" className="admin-directory-actions"><Button startIcon={<PersonAddAlt1 />} onClick={() => setCreateOpen(true)}>Nueva cuenta</Button><Button startIcon={<FileDownloadOutlined />} onClick={exportUsers}>Exportar CSV</Button></Stack>
          <Box className="admin-toolbar"><TextField className="admin-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar nombre, correo o ID" aria-label="Buscar usuarios" InputProps={{ startAdornment: <InputAdornment position="start"><Search /></InputAdornment> }} /><Box className="admin-filters" aria-label="Filtrar usuarios">{[["all", "Todos"], ["client", "Clientes"], ["admin", "Admins"], ["active", "Activas"], ["suspended", "Suspendidas"], ["pending", "Pendientes"], ["verified", "Aprobadas"], ["review", "En revisión"]].map(([value, label]) => <Button key={value} className={filter === value ? "selected" : ""} onClick={() => setFilter(value)}>{label}</Button>)}</Box></Box>
          <Box className="admin-controls"><Typography>Ordenar por</Typography><FormControl size="small"><Select value={sortBy} onChange={(event) => setSortBy(event.target.value)} aria-label="Ordenar usuarios"><MenuItem value="newest">Más recientes</MenuItem><MenuItem value="name">Nombre A–Z</MenuItem><MenuItem value="email">Correo A–Z</MenuItem></Select></FormControl><Box className="admin-controls-spacer" /><Typography>Filas</Typography><FormControl size="small"><Select value={pageSize} onChange={(event) => setPageSize(Number(event.target.value))} aria-label="Filas por página"><MenuItem value={10}>10</MenuItem><MenuItem value={25}>25</MenuItem><MenuItem value={50}>50</MenuItem></Select></FormControl></Box>
          <Box className="admin-table-wrap"><Table size="medium" aria-label="Cuentas de usuario"><TableHead><TableRow><TableCell>USUARIO</TableCell><TableCell>CORREO ELECTRÓNICO</TableCell><TableCell>TIPO DE ACCESO</TableCell><TableCell>VERIFICACIÓN</TableCell><TableCell>ESTADO</TableCell><TableCell>FECHA DE REGISTRO</TableCell><TableCell align="right">ACCIONES</TableCell></TableRow></TableHead><TableBody>
            {pagedUsers.map((item) => <TableRow key={item.id}><TableCell><Stack direction="row" alignItems="center" spacing={1.3}><Avatar className={`admin-table-avatar ${item.role === "admin" ? "is-admin" : ""}`}>{item.full_name?.trim().split(/\s+/).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "U"}</Avatar><Box><Typography className="admin-person-name">{item.full_name}</Typography><Typography className="admin-person-id">ID · {item.id.slice(0, 8).toUpperCase()}</Typography></Box></Stack></TableCell><TableCell><span className="admin-email">{item.email}</span></TableCell><TableCell><span className={`admin-role ${item.role}`}><i />{item.role === "admin" ? "Administrador" : "Cliente"}</span></TableCell><TableCell><span className={`admin-verification ${item.verification_status}`}><i />{item.verification_status === "verified" ? "Aprobada" : item.verification_status === "review" ? "En revisión" : "Pendiente"}</span></TableCell><TableCell><span className={`admin-status ${item.is_active ? "active" : "suspended"}`}><i />{item.is_active ? "Activa" : "Suspendida"}</span></TableCell><TableCell><span className="admin-date">{formatDate(item.created_at)}</span></TableCell><TableCell align="right"><Tooltip title="Editar cuenta"><Button className="admin-edit-button" aria-label={`Editar ${item.full_name}`} onClick={() => beginEdit(item)}><EditOutlined /></Button></Tooltip></TableCell></TableRow>)}
            {pagedUsers.length === 0 && <TableRow><TableCell colSpan={7}><Box className="admin-empty"><Box className="admin-empty-icon"><Search /></Box><Typography fontWeight={700}>{users.length ? "No encontramos resultados" : "Aún no hay cuentas registradas"}</Typography><Typography color="text.secondary">{users.length ? "Prueba otra búsqueda o cambia el filtro." : "Las nuevas cuentas aparecerán aquí."}</Typography></Box></TableCell></TableRow>}
          </TableBody></Table></Box>
          <Box className="admin-table-footer"><Typography>Mostrando <strong>{numberFormat.format(filteredUsers.length)}</strong> de <strong>{numberFormat.format(users.length)}</strong> cuentas</Typography><Typography><CheckCircleOutlineOutlined /> Datos protegidos</Typography></Box>
          <Box className="admin-pagination"><Typography>Página {page + 1} de {Math.max(1, Math.ceil(sortedUsers.length / pageSize))}</Typography><Button onClick={() => setPage((current) => Math.max(0, current - 1))} disabled={page === 0}>Anterior</Button><Button onClick={() => setPage((current) => Math.min(Math.ceil(sortedUsers.length / pageSize) - 1, current + 1))} disabled={(page + 1) * pageSize >= sortedUsers.length}>Siguiente</Button></Box>
        </Paper>
      </>}
      <Dialog open={Boolean(editingUser)} onClose={() => !saving && setEditingUser(null)} fullWidth maxWidth="sm" className="admin-edit-dialog">
        <DialogTitle>Administrar cuenta</DialogTitle>
        <DialogContent>
          <Typography className="admin-dialog-copy">Actualiza la información de acceso y el estado de esta cuenta.</Typography>
          <Stack spacing={2} className="admin-edit-fields">
            <TextField label="Nombre completo" value={editForm.full_name} onChange={(event) => setEditForm((current) => ({ ...current, full_name: event.target.value }))} required inputProps={{ maxLength: 120 }} />
            <TextField label="Correo electrónico" type="email" value={editForm.email} onChange={(event) => setEditForm((current) => ({ ...current, email: event.target.value }))} required />
            <FormControl fullWidth><InputLabel id="admin-user-role-label">Tipo de acceso</InputLabel><Select labelId="admin-user-role-label" label="Tipo de acceso" value={editForm.role} onChange={(event) => setEditForm((current) => ({ ...current, role: event.target.value }))}><MenuItem value="client">Cliente</MenuItem><MenuItem value="admin">Administrador</MenuItem></Select></FormControl>
            <FormControl fullWidth><InputLabel id="admin-user-verification-label">Estado de revisión</InputLabel><Select labelId="admin-user-verification-label" label="Estado de revisión" value={editForm.verification_status} onChange={(event) => setEditForm((current) => ({ ...current, verification_status: event.target.value }))}><MenuItem value="pending">Pendiente</MenuItem><MenuItem value="verified">Aprobada</MenuItem><MenuItem value="review">En revisión</MenuItem></Select></FormControl><Typography className="admin-review-note">Indicador interno manual; esta plataforma no almacena documentos de identidad.</Typography>
            <TextField label="Nota interna del cliente" value={editForm.admin_note} onChange={(event) => setEditForm((current) => ({ ...current, admin_note: event.target.value }))} multiline minRows={3} inputProps={{ maxLength: 2000 }} helperText="Solo visible para administradores. No incluyas contraseñas ni datos completos de tarjetas." />
            <Box className={`admin-status-control ${editForm.is_active ? "active" : "suspended"}`}><Box><Typography>{editForm.is_active ? "Cuenta activa" : "Cuenta suspendida"}</Typography><Typography>{editForm.is_active ? "Puede iniciar sesión y usar sus servicios." : "No podrá iniciar sesión mientras esté suspendida."}</Typography></Box><FormControlLabel control={<Switch checked={editForm.is_active} onChange={(event) => setEditForm((current) => ({ ...current, is_active: event.target.checked }))} />} label="" /></Box>
          </Stack>
          {editingUser?.id === user.id && <Alert severity="info" sx={{ mt: 2 }}>Esta es tu cuenta. No puedes quitarte el acceso administrativo ni suspenderla.</Alert>}
        </DialogContent>
        <DialogActions><Button onClick={() => setEditingUser(null)} disabled={saving}>Cancelar</Button><Button variant="contained" onClick={saveUser} disabled={saving || !editForm.full_name.trim() || !editForm.email.trim()}>{saving ? "Guardando..." : "Guardar cambios"}</Button></DialogActions>
      </Dialog>
      <Dialog open={createOpen} onClose={closeCreateDialog} fullWidth maxWidth="sm" className="admin-edit-dialog">
        <DialogTitle>Crear cuenta bancaria</DialogTitle>
        <DialogContent><Typography className="admin-dialog-copy">Da de alta un cliente o un miembro del equipo administrativo.</Typography><Stack spacing={2} className="admin-edit-fields"><TextField label="Nombre completo" value={createForm.full_name} onChange={(event) => setCreateForm((current) => ({ ...current, full_name: event.target.value }))} required inputProps={{ maxLength: 120 }} /><TextField label="Correo electrónico" type="email" value={createForm.email} onChange={(event) => setCreateForm((current) => ({ ...current, email: event.target.value }))} required /><TextField label="Contraseña inicial" type="password" value={createForm.password} onChange={(event) => setCreateForm((current) => ({ ...current, password: event.target.value }))} required inputProps={{ minLength: 8, maxLength: 128 }} helperText="Entrégala al titular únicamente por un canal privado." /><FormControl fullWidth><InputLabel id="new-user-role-label">Tipo de acceso</InputLabel><Select labelId="new-user-role-label" label="Tipo de acceso" value={createForm.role} onChange={(event) => setCreateForm((current) => ({ ...current, role: event.target.value }))}><MenuItem value="client">Cliente</MenuItem><MenuItem value="admin">Administrador</MenuItem></Select></FormControl></Stack></DialogContent>
        <DialogActions><Button onClick={closeCreateDialog} disabled={createBusy}>Cancelar</Button><Button variant="contained" onClick={createAccount} disabled={createBusy || !createForm.full_name.trim() || !createForm.email.trim() || createForm.password.length < 8}>{createBusy ? "Creando..." : "Crear cuenta"}</Button></DialogActions>
      </Dialog>
      <Dialog open={auditOpen} onClose={() => setAuditOpen(false)} fullWidth maxWidth="sm" className="admin-edit-dialog">
        <DialogTitle>Historial administrativo</DialogTitle><DialogContent><Typography className="admin-dialog-copy">Acciones recientes sobre las cuentas de la plataforma.</Typography>{auditLoading ? <Box className="admin-loading"><CircularProgress /></Box> : <Box className="admin-audit-list">{auditRows.length ? auditRows.slice(0, 30).map((entry) => <Box className="admin-audit-row" key={entry.id}><Box className="admin-audit-icon"><History /></Box><Box><Typography>{entry.summary}</Typography><Typography>{users.find((item) => item.id === entry.target_id)?.full_name || "Cuenta"} · por {users.find((item) => item.id === entry.actor_id)?.full_name || "Administrador"}</Typography></Box><time>{formatDate(entry.created_at)}</time></Box>) : <Typography color="text.secondary">Todavía no hay acciones registradas.</Typography>}</Box>}</DialogContent><DialogActions><Button onClick={() => setAuditOpen(false)}>Cerrar</Button></DialogActions>
      </Dialog>
      <Box component="footer" className="admin-footer"><Brand /><Typography>© 2026 Norte Banco · Centro de administración</Typography><Typography><ShieldOutlined /> Plataforma protegida</Typography></Box>
    </Container>
  </Box>;
}

export { AdminDashboard };
