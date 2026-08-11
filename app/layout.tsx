import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PresupuestoFlash — Presupuestos profesionales en minutos",
  description:
    "Crea, envía y trackea presupuestos profesionales para tus clientes freelance en minutos. PDF con tu marca, sin Excel."
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
