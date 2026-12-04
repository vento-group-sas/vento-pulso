import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Vento Group | Pulso Admin",
    template: "%s | Vento Group",
  },
  icons: { icon: "/pulso.svg" },
  description: "Administración de Vento Pulso · Vento Group",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
