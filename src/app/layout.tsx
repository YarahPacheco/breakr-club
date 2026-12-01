import type { Metadata } from "next";
import { Anton, Inter } from "next/font/google";
import "./globals.css";
import { BreakrProvider } from "@/context/BreakrContext";

const anton = Anton({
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
    "O ponto de encontro de quem veste Breakr. Publique fotos vivendo no limite ou envie sua arte autoral para inspirar novas estampas da marca.",
  openGraph: {
    title: "BREAKR CLUB // Não Poste, Quebre • Sua Arte na Breakr",
    description:
      "Breakr é atitude! Streetwear urbano, poste e concorra a prêmios, sua arte estampada.",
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
    <html lang="pt-BR" className={`${anton.variable} ${inter.variable}`}>
      <body className="font-sans antialiased selection:bg-breakr-lime selection:text-black">
        <BreakrProvider>{children}</BreakrProvider>
      </body>
    </html>
  );
}
