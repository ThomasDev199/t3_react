import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Alert, Box, Button, Chip, Divider, IconButton, InputAdornment, LinearProgress, Paper, Stack, TextField, Typography } from "@mui/material";
import { CheckCircleRounded, LockOutlined, RadioButtonUnchecked, Security, Visibility, VisibilityOff } from "@mui/icons-material";
import { Brand } from "../../components/shared/Brand";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const PASSWORD_RULES = [
  { label: "Al menos 8 caracteres", test: (value) => value.length >= 8 },
  { label: "Una letra mayúscula", test: (value) => /[A-Z]/.test(value) },
  { label: "Una letra minúscula", test: (value) => /[a-z]/.test(value) },
  { label: "Un número", test: (value) => /\d/.test(value) },
  { label: "Un símbolo (por ejemplo, ! o #)", test: (value) => /[^\p{L}\p{M}\d\s]/u.test(value) },
];

function validateName(value) {
  const name = value.trim();
  if (!name) return "Escribe tu nombre completo.";
  if (name.length < 2) return "El nombre debe tener al menos 2 caracteres.";
  if (name.length > 120) return "El nombre no puede superar los 120 caracteres.";
  if (!/[\p{L}\p{M}]/u.test(name) || /[^\p{L}\p{M}\s.'-]/u.test(name)) return "Usa letras, espacios, apóstrofes o guiones.";
  return "";
}

function validateEmail(value) {
  const email = value.trim();
  if (!email) return "Escribe tu correo electrónico.";
  if (email.length > 320 || !EMAIL_PATTERN.test(email)) return "Escribe un correo válido, por ejemplo nombre@correo.com.";
  return "";
}

function Login({ onLogin, onBack }) {
  const [mode, setMode] = useState("login");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [attempted, setAttempted] = useState(false);
  const [touched, setTouched] = useState({});
  const registering = mode === "register";

  const passwordRules = useMemo(() => [
    ...PASSWORD_RULES.map((rule) => ({ ...rule, passed: rule.test(password) })),
    { label: "Las contraseñas coinciden", passed: Boolean(confirmPassword) && confirmPassword === password },
  ], [password, confirmPassword]);
  const passedRules = passwordRules.filter((rule) => rule.passed).length;
  const passwordProgress = Math.round((passedRules / PASSWORD_RULES.length) * 100);
  const nameError = registering ? validateName(fullName) : "";
  const emailError = validateEmail(email);
  const confirmError = !confirmPassword ? "Confirma tu contraseña." : confirmPassword !== password ? "Las contraseñas no coinciden." : "";
  const passwordReady = PASSWORD_RULES.every((rule) => rule.test(password));
  const registrationReady = !nameError && !emailError && passwordReady && Boolean(confirmPassword) && !confirmError;
  const showNameError = registering && (attempted || touched.fullName) && Boolean(nameError);
  const showEmailError = (attempted || touched.email) && Boolean(emailError);
  const showPasswordError = !registering && (attempted || touched.password) && !password;
  const showConfirmError = registering && (attempted || touched.confirmPassword) && Boolean(confirmError);

  const markTouched = (field) => setTouched((current) => ({ ...current, [field]: true }));

  const submit = async (event) => {
    event.preventDefault();
    setAttempted(true);
    setError("");
    if (registering ? !registrationReady : Boolean(emailError) || !password) return;

    setBusy(true);
    try {
      await onLogin({
        ...(registering ? { full_name: fullName.trim() } : {}),
        email: email.trim().toLowerCase(),
        password,
        register: registering,
      });
    } catch (submitError) {
      setError(submitError.message || "No fue posible completar el acceso.");
    } finally {
      setBusy(false);
    }
  };

  const changeMode = () => {
    setMode(registering ? "login" : "register");
    setError("");
    setAttempted(false);
    setTouched({});
    setPassword("");
    setConfirmPassword("");
  };

  return <motion.div className="login-shell" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
    <Box className="login-left"><Box className="login-top"><Brand /></Box><Box className="login-content">
      <Chip icon={<Security sx={{ "&&": { color: "#36765a" } }} />} label="Tu dinero, en buenas manos" className="secure-chip" />
      <Typography variant="h1" className="login-title">Tus finanzas,<br /><span>a tu manera.</span></Typography>
      <Typography className="login-copy">Todo lo que necesitas para manejar tu dinero, en un solo lugar. Simple, cercano y siempre contigo.</Typography>
      <Paper elevation={0} className="login-note"><Box className="note-icon"><LockOutlined /></Box><Box><Typography fontWeight={700} fontSize={14}>Cuenta protegida</Typography><Typography fontSize={13} color="text.secondary">Tus credenciales se validan de forma segura.</Typography></Box></Paper>
    </Box><Typography className="login-footer">© 2026 Norte Banco · Hecho para ti</Typography></Box>
    <Box className="login-right"><Button className="login-back" onClick={onBack}>← Volver al inicio</Button><Box className="login-mobile-brand"><Brand /></Box>
      <Paper elevation={0} className={`login-card ${registering ? "registering" : ""}`}><Typography className="eyebrow">{registering ? "ÚNETE A NORTE" : "BIENVENIDO DE VUELTA"}</Typography><Typography variant="h4" className="form-title">{registering ? "Crea tu cuenta." : "Qué bueno verte."}</Typography><Typography color="text.secondary" className="form-subtitle">{registering ? "Regístrate para comenzar." : "Inicia sesión para entrar a tu cuenta."}</Typography>
        {error && <Alert severity="error" sx={{ mb: 2 }} onClose={() => setError("")}>{error}</Alert>}
        <Box component="form" onSubmit={submit} noValidate>
          {registering && <><Typography className="field-label">Nombre completo</Typography><TextField fullWidth placeholder="Tu nombre" value={fullName} onChange={(event) => { setFullName(event.target.value); setError(""); }} onBlur={() => markTouched("fullName")} autoComplete="name" required inputProps={{ minLength: 2, maxLength: 120, autoComplete: "name" }} error={showNameError} helperText={showNameError ? nameError : "Usa el nombre que aparece en tus documentos."} sx={{ mb: 2 }} /></>}
          <Typography className="field-label">Correo electrónico</Typography><TextField fullWidth placeholder="tu@correo.com" type="email" value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} onBlur={() => markTouched("email")} autoComplete="email" required inputProps={{ maxLength: 320, autoComplete: "email" }} error={showEmailError} helperText={showEmailError ? emailError : undefined} />
          <Stack direction="row" justifyContent="space-between" alignItems="center" className="password-label"><Typography className="field-label">Contraseña</Typography>{!registering && <Typography className="forgot-button">Acceso seguro</Typography>}</Stack>
          <TextField fullWidth placeholder={registering ? "Crea una contraseña segura" : "Ingresa tu contraseña"} type={visible ? "text" : "password"} value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} onBlur={() => markTouched("password")} autoComplete={registering ? "new-password" : "current-password"} required inputProps={{ minLength: registering ? 8 : 1, maxLength: 128, autoComplete: registering ? "new-password" : "current-password" }} error={showPasswordError} helperText={showPasswordError ? "Escribe tu contraseña." : undefined} InputProps={{ endAdornment: <InputAdornment position="end"><IconButton onClick={() => setVisible(!visible)} edge="end" aria-label={visible ? "Ocultar contraseña" : "Mostrar contraseña"}>{visible ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment> }} />

          {registering && <>
            <Box className="password-strength" aria-live="polite"><Box className="password-strength-heading"><Typography>Requisitos para crear tu cuenta</Typography><Typography className={passwordProgress === 100 ? "complete" : ""}>{passedRules} de {passwordRules.length}</Typography></Box><LinearProgress variant="determinate" value={passwordProgress} className={passwordProgress === 100 ? "complete" : ""} /><Box className="password-requirements">{passwordRules.map((rule) => <Box className={`password-requirement ${rule.passed ? "passed" : ""}`} key={rule.label}>{rule.passed ? <CheckCircleRounded /> : <RadioButtonUnchecked />}<Typography>{rule.label}</Typography></Box>)}</Box></Box>
            <Typography className="field-label confirm-label">Confirmar contraseña</Typography><TextField fullWidth placeholder="Vuelve a escribir tu contraseña" type="password" value={confirmPassword} onChange={(event) => { setConfirmPassword(event.target.value); setError(""); if (event.target.value) markTouched("confirmPassword"); }} onBlur={() => markTouched("confirmPassword")} autoComplete="new-password" required inputProps={{ maxLength: 128, autoComplete: "new-password" }} error={showConfirmError} helperText={showConfirmError ? confirmError : confirmPassword && !confirmError ? "Las contraseñas coinciden." : undefined} />
          </>}
          <Button type="submit" fullWidth variant="contained" className="login-submit" disabled={busy || (registering && !registrationReady)}>{busy ? "Conectando…" : registering ? "Crear mi cuenta" : "Entrar a mi cuenta"} <span>→</span></Button>
        </Box>
        <Divider className="login-divider"><Typography className="social-divider-label">{registering ? "¿Ya tienes cuenta?" : "¿Primera vez en Norte?"}</Typography></Divider>
        <Button fullWidth variant="outlined" onClick={changeMode}>{registering ? "Iniciar sesión" : "Crear una cuenta"}</Button>
        <Stack direction="row" spacing={1.1} alignItems="center" justifyContent="center" className="login-safe"><LockOutlined sx={{ fontSize: 16, color: "#748078" }} /><Typography className="safe-copy">Tu información está protegida y segura</Typography></Stack>
      </Paper><Typography className="right-footer">¿Necesitas ayuda? <a href="mailto:ayuda@norte.example">Estamos para ti</a></Typography>
    </Box>
  </motion.div>;
}

export { Login };
