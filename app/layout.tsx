import type { Metadata } from "next";
import "./globals.css";
import "lenis/dist/lenis.css";
import { SmoothScroll } from "@/components/smooth-scroll";
import { ScrollRestore } from "@/components/scroll-restore";
import { Toaster } from "@/components/ui/sonner";
import { CSButton } from "@/components/cs-button";
import { I18nProvider } from "@/components/i18n-provider";
import { AuthProvider } from "@/components/auth-provider";

export const metadata: Metadata = {
  title: "Skyra Store — Cheapest & Most Trusted Game Top-Up",
  description: "Top up your favorite games at the lowest prices. QRIS & Bank Transfer (VA BCA, Mandiri, BRI, BNI). Instant processing, guaranteed refunds.",
  // Favicons from /public (app/icon.png would become a route and the
  // Cloudflare Pages build rejects non-edge routes).
  icons: {
    icon: [{ url: "/icon.png", type: "image/png", sizes: "512x512" }],
    apple: "/apple-icon.png",
  },
  openGraph: {
    title: "Skyra Store — Cheapest Game Top-Up",
    description: "Heart Service · Run Service · Game Top-Up — fast, secure, affordable.",
    images: ["https://lh3.googleusercontent.com/d/1HmBuyY8D5ccBUUAP-GsCuiTNxpxsaDsu"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Fredoka:wght@400;500;600;700&family=Inter:wght@400;500;600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <I18nProvider>
          <AuthProvider>
            <SmoothScroll />
            <ScrollRestore />
            {children}
            <CSButton />
            <Toaster />
          </AuthProvider>
        </I18nProvider>
      </body>
    </html>
  );
}
