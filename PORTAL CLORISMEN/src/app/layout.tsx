import type { Metadata, Viewport } from "next";
import { Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["300", "500", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://portal.clorismen.co.id"),
  title: "Portal Clorismen",
  description: "Satu pintu ke Dashboard ERP Omnichannel, Automation, dan Marketplace Clorismen.",
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#040d17",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${inter.variable} ${jakarta.variable}`}>
      <body className="bg-navy-950 text-slate-100">{children}</body>
    </html>
  );
}
