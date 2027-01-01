import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Arabic, Space_Grotesk } from "next/font/google";
import "./globals.css";

const ibmArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "700"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "WEXK | Spatial Cognitive OS",
  description: "بيئة التواصل الواقعي، المعرفة، والإنتاجية ثلاثية الأبعاد",
  manifest: "/manifest.json",
};

export const viewport: Viewport = {
  themeColor: "#030308",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${ibmArabic.variable} ${spaceGrotesk.variable}`}>
      <body className="font-[family-name:var(--font-arabic)] antialiased bg-[#030308] text-[#F8FAFC] overflow-x-hidden">
        {children}
      </body>
    </html>
  );
}