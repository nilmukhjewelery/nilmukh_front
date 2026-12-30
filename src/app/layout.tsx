import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Cormorant_Garamond, DM_Sans, Inter, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import {
  DEFAULT_DESCRIPTION,
  DEFAULT_OG_IMAGE,
  DEFAULT_TITLE,
  PRIMARY_KEYWORDS,
  SITE_NAME,
  SITE_URL,
} from "@/lib/seo/constants";
import { getRootJsonLd } from "@/lib/seo/jsonLd";
import { JsonLd } from "@/components/seo/JsonLd";
import {
  GoogleTagManager,
  GoogleTagManagerNoscript,
} from "@/components/analytics/GoogleTagManager";
import { MetaPixel, MetaPixelNoscript } from "@/components/analytics/MetaPixel";
import { GtmRouteTracker } from "@/components/analytics/GtmRouteTracker";
import { QueryProvider } from "@/provider/Queryprovider";
import { AuthProvider } from "@/provider/AuthProvider";
import { CartProvider } from "@/provider/CartProvider";
import { WishlistProvider } from "@/provider/WishlistProvider";
import { CartDesktopDrawer } from "@/components/cart/CartDesktopDrawer";
import { CheckoutModal } from "@/components/checkout/CheckoutModal";
import { WishlistDrawer } from "@/components/shared/WishlistDrawer";
import { Header } from "@/components/shared/Header";
import { LazyFooter } from "@/components/shared/LazyFooter";
// import { CookieConsent } from "@/components/shared/CookieConsent";
import { FloatingScrollButton } from "@/components/shared/FloatingScrollButton";
// import { FloatingWhatsAppButton } from "@/components/shared/FloatingWhatsAppButton";
import { StorageGate } from "@/components/shared/StorageAccessRequired";
import { InfluencerCodeCapture } from "@/components/shared/InfluencerCodeCapture";
import { ChunkLoadRecovery } from "@/components/shared/ChunkLoadRecovery";
import { Toaster } from "@/components/ui/sonner";

const bodySans = Plus_Jakarta_Sans({
  variable: "--font-body-sans",
  subsets: ["latin"],
});

const titleSans = DM_Sans({
  variable: "--font-title-sans",
  subsets: ["latin"],
});

const displaySerif = Cormorant_Garamond({
  variable: "--font-display-serif",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const headerSans = Inter({
  variable: "--font-header-sans",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // maximumScale: 1,
  // userScalable: false,
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: DEFAULT_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: DEFAULT_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: PRIMARY_KEYWORDS,
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "jewellery",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    siteName: SITE_NAME,
    url: SITE_URL,
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: DEFAULT_OG_IMAGE,
        width: 1200,
        height: 630,
        alt: `${SITE_NAME} - Imitation Jewellery`,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    images: [DEFAULT_OG_IMAGE],
  },
  alternates: {
    canonical: SITE_URL,
  },
  other: {
    'facebook-domain-verification': process.env.NEXT_PUBLIC_FACEBOOK_DOMAIN_VERIFICATION?.trim() || '',
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bodySans.variable} ${titleSans.variable} ${displaySerif.variable} ${headerSans.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col overflow-x-clip bg-white font-sans text-[#161616]">
        <JsonLd data={getRootJsonLd()} />
        <GoogleTagManagerNoscript />
        <GoogleTagManager />
        <MetaPixelNoscript />
        <MetaPixel />
        <QueryProvider>
          <StorageGate>
            <AuthProvider>
              <CartProvider>
                <WishlistProvider>
                  <ChunkLoadRecovery />
                  <Suspense fallback={null}>
                    <GtmRouteTracker />
                    <InfluencerCodeCapture />
                  </Suspense>
                  <Toaster />
                  <Header />
                  <CartDesktopDrawer />
                  <CheckoutModal />
                  <WishlistDrawer />
                  <main className="flex-1 bg-white text-[#161616]">{children}</main>
                  <LazyFooter />
                  {/* <FloatingWhatsAppButton /> */}
                  <FloatingScrollButton />
                  {/* <CookieConsent /> */}
                </WishlistProvider>
              </CartProvider>
            </AuthProvider>
          </StorageGate>
        </QueryProvider>
      </body>
    </html>
  );
}
