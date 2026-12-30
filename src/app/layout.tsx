import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cofengo | Cafe & Restoran",
  description:
    "Cofengo - şehrin kalbinde sıcacık bir mola noktası. Menümüzü, etkinliklerimizi keşfedin ve bize ulaşın.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#1d120c" };

// Tum icerik SQLite'tan okunur; admin degisiklikleri aninda gorunsun diye
// statik on-uretim kapali.
export const dynamic = "force-dynamic";

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="tr" className="h-full scroll-smooth antialiased">
      <body className="flex min-h-full flex-col bg-cream text-espresso">{children}</body>
    </html>
  );
}
