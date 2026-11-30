import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
});

export const metadata: Metadata = {
  title: "Commit Canvas — Square-First Git Contribution Studio",
  description:
    "Design, seed, and apply real backdated Git commit patterns with a local-first Square-First Studio & CLI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jetbrainsMono.variable}>
      <body className="min-h-screen font-mono antialiased selection:bg-[#39d353] selection:text-[#0d1117]">
        {children}
      </body>
    </html>
  );
}
