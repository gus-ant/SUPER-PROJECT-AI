import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { getServerLocale } from "@/lib/localeServer";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Commit Canvas — Estúdio Square-First de Contribuições Git",
  description:
    "Desenhe, gere padrões orgânicos por seed e aplique commits retroativos reais no GitHub com o Estúdio e CLI local-first.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const locale = getServerLocale();
  return (
    <html lang={locale === "en" ? "en" : "pt-BR"} className={jetbrainsMono.variable}>
      <body className="min-h-screen font-mono antialiased selection:bg-[#39d353] selection:text-[#0d1117]">
        {children}
      </body>
    </html>
  );
}
