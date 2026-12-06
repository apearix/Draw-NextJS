import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SmoothScroll } from "@/components/common/SmoothScroll";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["200", "300", "400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta-sans",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#6D28F5",
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL("https://draw.apearix.com"),
  title: {
    default: "Apearix Draw | Open-Source Customizable SVG Illustrations",
    template: "%s | Apearix Draw",
  },
  description:
    "Open-source, live color-customizable SVG illustrations for modern web apps, React, Next.js, and SaaS products. Customize brand colors in real time and copy SVG, React JSX, or high-res PNGs in one click.",
  keywords: [
    "Open Source SVG Illustrations",
    "Customizable SVG Illustrations",
    "React SVG Components",
    "Next.js Illustrations",
    "Free SaaS Illustrations",
    "Dynamic Color SVG",
    "Apearix Draw",
    "UI Illustrations",
  ],
  authors: [{ name: "Apearix Community", url: "https://draw.apearix.com" }],
  creator: "Apearix",
  publisher: "Apearix",
  category: "Design Tools",
  icons: {
    icon: [
      { url: "/favicon.ico" },
      { url: "/logo.png", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: "/apple-icon.png",
  },
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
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
    title: "Apearix Draw | Live-Customizable Open-Source SVG Illustrations",
    description:
      "Pick your brand color once, customize every illustration in real time, and export clean SVG, React JSX, or high-res PNGs.",
    url: "https://draw.apearix.com",
    siteName: "Apearix Draw",
    locale: "en_US",
    type: "website",
    images: [
      {
        url: "https://draw.apearix.com/opengraph-image",
        width: 1200,
        height: 630,
        alt: "Apearix Draw — Open-Source Customizable SVG Illustrations",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Apearix Draw | Open-Source Customizable SVG Illustrations",
    description:
      "Customize SVG brand colors in real time. Copy SVG, React JSX, or PNG in one click.",
    site: "@apearix",
    creator: "@apearix",
    images: ["https://draw.apearix.com/opengraph-image"],
  },
  verification: {
    google:
      process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION ||
      "google-site-verification-placeholder",
    yandex:
      process.env.NEXT_PUBLIC_YANDEX_VERIFICATION ||
      "yandex-verification-placeholder",
  },
  alternates: {
    canonical: "https://draw.apearix.com",
  },
};

const jsonLdOrganization = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://draw.apearix.com/#organization",
  name: "Apearix Draw",
  url: "https://draw.apearix.com",
  logo: "https://draw.apearix.com/icon",
  sameAs: [
    "https://x.com/apearix",
    "https://github.com/apearix",
    "https://www.linkedin.com/company/apearix/",
  ],
  description:
    "Open-source customizable SVG illustration library and community contribution studio by Apearix.",
};

const jsonLdWebsite = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": "https://draw.apearix.com/#website",
  name: "Apearix Draw",
  url: "https://draw.apearix.com",
  publisher: {
    "@id": "https://draw.apearix.com/#organization",
  },
  potentialAction: {
    "@type": "SearchAction",
    target: "https://draw.apearix.com/?q={search_term_string}",
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${plusJakartaSans.variable} ${geistSans.variable} ${geistMono.variable} font-sans h-full antialiased scroll-smooth`}
    >
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLdOrganization),
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdWebsite) }}
        />
      </head>

      <body className="min-h-full flex flex-col font-sans selection:bg-[#6D28F5] selection:text-white relative bg-white text-body">
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}
