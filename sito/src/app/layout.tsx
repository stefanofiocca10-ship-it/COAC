import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const body = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});

const heading = Fraunces({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-heading",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "C.O.A.C. — Consorzio Opere Agrarie Cravegna",
    template: "%s — C.O.A.C.",
  },
  description:
    "Consorzio Opere Agrarie di Cravegna. Comunicazioni sulla strada e sull’acqua, regolamento, documenti e contatti.",
};

export const viewport: Viewport = {
  themeColor: "#1e3a2f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="it" className={`${body.variable} ${heading.variable} motion`}>
      <body>{children}</body>
    </html>
  );
}
