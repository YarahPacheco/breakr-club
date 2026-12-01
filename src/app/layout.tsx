import type { Metadata } from "next";
import { Anton, Space_Grotesk } from "next/font/google";
import "./globals.css";
import { BreakrProvider } from "@/context/BreakrContext";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-space",
  display: "swap",
});

export const metadata: Metadata = {
  title: "BREAKR CLUB // Comunidade Oficial Break Rules",
  description:
    "Comunidade oficial da marca Breakr. Publique sua foto no limite ou envie sua arte para virar estampa oficial oversized no próximo drop.",
  openGraph: {
    title: "BREAKR CLUB // Não Poste, Quebre • Sua Arte na Breakr",
    description:
      "Vote nas melhores fotos e artes da comunidade Breakr e conquiste cupons e estampas oficiais.",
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
    <html lang="pt-BR" className={`${anton.variable} ${spaceGrotesk.variable}`}>
      <body className="font-sans antialiased selection:bg-breakr-lime selection:text-black">
        <BreakrProvider>{children}</BreakrProvider>
      </body>
    </html>
  );
}
