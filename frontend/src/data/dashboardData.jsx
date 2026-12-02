import { ArrowDownward, CreditCard, Dashboard as DashboardIcon, Payments, ReceiptLong, Savings } from "@mui/icons-material";

const movements = [
  { name: "Mercado La 14", detail: "Hoy · 10:42 a. m.", amount: "− $84.500", type: "expense", mark: "M", color: "#f6eee2" },
  { name: "Nómina · Acme S.A.S.", detail: "Ayer · 8:15 a. m.", amount: "+ $3.200.000", type: "income", mark: "A", color: "#e7f3eb" },
  { name: "Netflix", detail: "24 nov · 6:30 p. m.", amount: "− $32.900", type: "expense", mark: "N", color: "#fae9e8" },
  { name: "Café San Alberto", detail: "23 nov · 11:08 a. m.", amount: "− $18.000", type: "expense", mark: "S", color: "#f4e9df" },
];
const navItems = [
  { label: "Resumen", icon: <DashboardIcon /> }, { label: "Transferencias", icon: <Payments /> },
  { label: "Depositar", icon: <ArrowDownward /> },
  { label: "Tarjetas", icon: <CreditCard /> }, { label: "Ahorros", icon: <Savings /> },
  { label: "Movimientos", icon: <ReceiptLong /> },
];

export { movements, navItems };
