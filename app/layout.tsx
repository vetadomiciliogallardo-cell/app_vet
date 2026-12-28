import type { Metadata } from "next";
import { Bricolage_Grotesque, Figtree } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Vet a Domicilio · Dra. Claudia Gallardo | Santiago",
  description:
    "Atención veterinaria y cuidados a domicilio en Santiago de Chile: Consulta general, vacunación, desparasitación, curaciones, toma de muestras, cuidados post tratamiento y paseos programados. Agenda tu hora en línea.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es-CL">
      <body
        className={`${bricolage.variable} ${figtree.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
