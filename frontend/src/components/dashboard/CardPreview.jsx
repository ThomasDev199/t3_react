import { useState } from "react";
import { Box, Button, Chip, IconButton, Paper, Stack, Typography } from "@mui/material";
import { LockOutlined } from "@mui/icons-material";

function CardPreview({ userName, onClick }) {
  const [frozen, setFrozen] = useState(false);
  return <Paper elevation={0} className="card-preview"><Stack direction="row" justifyContent="space-between" alignItems="center"><Typography fontWeight={700} fontSize={15}>Mi tarjeta</Typography><IconButton size="small" onClick={() => setFrozen(!frozen)} title={frozen ? "Descongelar tarjeta" : "Congelar tarjeta"}><LockOutlined fontSize="small" /></IconButton></Stack><Box className={`bank-card ${frozen ? "frozen-card" : ""}`}><Stack direction="row" justifyContent="space-between"><Typography fontWeight={700}>norte<span>.</span></Typography><Typography className="card-type">VISA</Typography></Stack><Box className="card-chip" /><Typography className="card-number">•••• &nbsp;•••• &nbsp;•••• &nbsp;2846</Typography><Stack direction="row" justifyContent="space-between" alignItems="end"><Box><Typography className="card-owner-label">TITULAR</Typography><Typography className="card-owner">{userName.toUpperCase()}</Typography></Box><Typography className="card-expiry">09/28</Typography></Stack></Box><Stack direction="row" justifyContent="space-between" alignItems="center" mt={2}><Typography color="text.secondary" fontSize={12}>Estado de la tarjeta</Typography><Chip size="small" label={frozen ? "Congelada" : "Activa"} className={`active-chip ${frozen ? "frozen-chip" : ""}`} onClick={() => setFrozen(!frozen)} /></Stack><Button className="card-settings" onClick={onClick}>{frozen ? "Descongelar tarjeta →" : "Congelar tarjeta →"}</Button></Paper>;
}

export { CardPreview };
