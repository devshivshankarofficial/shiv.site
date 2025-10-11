import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Inter } from "next/font/google";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://devshiva.site"), // change to your domain or remove during local dev
  title: {
    default: "Shiv Shankar Dev — Personal Site",
    template: "%s · Shiv Shankar Dev",
  },
  description: "Student founder building SwaraConnects — a living student ecosystem.",
  keywords: [
    "Shiv Shankar Dev",
    "SwaraConnects",
    "student founder",
    "Kota",
    "JEE",
    "learning ecosystem",
  ],
  authors: [{ name: "Shiv Shankar Dev", url: "https://devshiva.site" }],
  creator: "Shiv Shankar Dev",
  publisher: "Shiv Shankar Dev",
  category: "Education",
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "https://devshiva.site/",
    siteName: "Shiv Shankar Dev",
    title: "Shiv Shankar Dev — Personal Site",
    description:
      "Student founder building SwaraConnects — a living student ecosystem.",
    images: [
      {
        url: "/og.png", // add this image to your /public folder (1200×630)
        width: 1200,
        height: 630,
        alt: "Shiv Shankar Dev — SwaraConnects",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Shiv Shankar Dev — Personal Site",
    description:
      "Student founder building SwaraConnects — a living student ecosystem.",
    images: ["/og.png"],
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
};

export const viewport: Viewport = {
  themeColor: "#0ea5e9",
  colorScheme: "dark",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Shiv Shankar Dev",
    url: "https://devshiva.site",
    jobTitle: "Student Founder",
    description:
      "Student founder building SwaraConnects — a living student ecosystem.",
    sameAs: [
      "https://www.linkedin.com/in/shiv-shankar-dev",
      "https://github.com/", // replace with your real profile
      "https://youtube.com/", // replace with your real channel
    ],
  };

  return (
    <html
      lang="en"
      className={`${inter.variable} antialiased`}
      suppressHydrationWarning
    >
      <body className="bg-black text-white selection:bg-cyan-500/30">
        {/* Structured data for richer SEO */}
        <script
          type="application/ld+json"
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        {children}
      </body>
    </html>
  );
}
