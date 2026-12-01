import type { Metadata } from "next";
import { Archivo_Black, Inter } from "next/font/google";
import "./globals.css";
import { BreakrProvider } from "@/context/BreakrContext";

const archivoBlack = Archivo_Black({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BREAKR CLUB // Streetwear Urbano • Comunidade Oficial",
  description:
    "Movimento é liberdade. Breakr é atitude! Participe dos ciclos da comunidade Breakr, vote e conquiste benefícios exclusivos.",
  openGraph: {
    title: "BREAKR CLUB // Não Poste, Quebre • Sua Arte na Breakr",
    description:
      "Streetwear urbano e atitude sem limites. Vote nas melhores fotos e artes da comunidade Breakr.",
    type: "website",
    locale: "pt_BR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR" className={`${archivoBlack.variable} ${inter.variable}`}>
      <body className="font-sans antialiased selection:bg-breakr-lime selection:text-black">
        <BreakrProvider>{children}</BreakrProvider>
      </body>
    </html>
  );
}
