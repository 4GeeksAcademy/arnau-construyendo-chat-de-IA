import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CraftChat — Chat con estadísticas",
  description: "Una interfaz de chat retro para explorar conversaciones y su uso de tokens.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={geistMono.variable}>
      <body>{children}</body>
    </html>
  );
}
