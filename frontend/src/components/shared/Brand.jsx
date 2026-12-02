import { Box, IconButton, Stack, Typography } from "@mui/material";
import { AccountBalance, DarkMode, LightMode } from "@mui/icons-material";

function Brand() {
  return <Stack direction="row" alignItems="center" spacing={1.2}><Box className="brand-mark"><AccountBalance sx={{ fontSize: 20 }} /></Box><Typography className="brand-name">norte<span>.</span></Typography></Stack>;
}

function GoogleMark() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.7c3.9-3.6 6-8.8 6-15Z"/><path fill="#FF3D00" d="M24 44c5.5 0 10.1-1.8 13.5-4.8l-6.7-5.1c-1.8 1.2-4 2-6.8 2-5.3 0-9.8-3.6-11.4-8.4H5.7v5.3A20 20 0 0 0 24 44Z"/><path fill="#4CAF50" d="M12.6 27.7a12 12 0 0 1 0-7.4V15H5.7a20 20 0 0 0 0 18Z"/><path fill="#1976D2" d="M24 12.1c3 0 5.7 1 7.8 3.1l5.8-5.8A19.4 19.4 0 0 0 24 4 20 20 0 0 0 5.7 15l6.9 5.3c1.6-4.7 6.1-8.2 11.4-8.2Z"/></svg>;
}

function AppleMark() {
  return <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16.37 12.63c.02 2.15 1.89 2.87 1.91 2.88-.02.05-.3 1.03-.99 2.04-.6.87-1.23 1.74-2.22 1.76-.97.02-1.28-.57-2.39-.57s-1.46.55-2.38.59c-.95.04-1.68-.94-2.28-1.8-1.24-1.8-2.19-5.1-.92-7.32a3.52 3.52 0 0 1 2.97-1.8c.93-.02 1.8.63 2.38.63.58 0 1.66-.78 2.8-.67.48.02 1.84.2 2.71 1.5-.07.05-1.62.95-1.6 2.76ZM14.53 6.5a3.2 3.2 0 0 0 .73-2.3 3.26 3.26 0 0 0-2.1 1.07 3.03 3.03 0 0 0-.75 2.22 2.7 2.7 0 0 0 2.12-.99Z"/></svg>;
}

function ThemeToggle({ dark, onToggle }) {
  return <IconButton className="theme-toggle" onClick={onToggle} aria-label={dark ? "Activar modo claro" : "Activar modo oscuro"} title={dark ? "Modo claro" : "Modo oscuro"}>{dark ? <LightMode /> : <DarkMode />}</IconButton>;
}

export { Brand, GoogleMark, AppleMark, ThemeToggle };
