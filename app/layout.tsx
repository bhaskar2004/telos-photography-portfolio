import type React from "react"
import type { Metadata, Viewport } from "next"
import { Syne, Epilogue, IBM_Plex_Mono } from "next/font/google"
import SmoothScroll from "@/components/smooth-scroll"
import Particles from "@/components/particles"
import BackToTop from "@/components/back-to-top"
import { CommandPalette } from "@/components/command-palette"
import "./globals.css"

const SITE_URL = "https://fresnel.bhaskar.xyz"
const SITE_NAME = "Fresnel Photography"
const SITE_TITLE = "Fresnel Photography — Archival Storytelling & Cinematic Visuals"
const SITE_DESCRIPTION =
  "Fresnel is a premier photography studio by Bhaskar, specializing in archival storytelling, editorial commissions, and cinematic landscapes. Discover intentional photography in Bengaluru, India."
const OG_IMAGE = "/og-image.png"

const syne = Syne({
  subsets: ["latin"],
  variable: "--font-syne",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
  preload: true,
})

const epilogue = Epilogue({
  subsets: ["latin"],
  variable: "--font-epilogue",
  display: "swap",
  weight: ["300", "400", "500", "600", "700"],
  preload: true,
})

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  variable: "--font-plex-mono",
  display: "swap",
  weight: ["400", "500", "600"],
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  alternates: {
    canonical: "/",
  },
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "Fresnel",
    "Fresnel Photography",
    "Bhaskar Fresnel",
    "Cinematic Storytelling",
    "Archival Photography",
    "Minimalist Photographer Bengaluru",
    "Editorial Photography Portfolio",
    "Fine Art Photography India",
    "Bespoke Portraiture",
    "Contemporary Art Photography",
    "Visual Storyteller India",
    "Professional Photographer Bengaluru",
    "Photography Archives",
  ],
  authors: [{ name: SITE_NAME, url: SITE_URL }],
  creator: SITE_NAME,
  publisher: SITE_NAME,
  category: "photography",
  icons: {
    icon: "/favicon.png",
    apple: [{ url: "/favicon.png", sizes: "180x180", type: "image/png" }],
    shortcut: "/favicon.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description:
      "Explore the archival photography of Fresnel. A collection of intentional moments, cinematic landscapes, and minimalist storytelling.",
    images: [
      {
        url: OG_IMAGE,
        width: 640,
        height: 640,
        alt: `${SITE_NAME} — Portfolio`,
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    site: "@fresnelphotography",
    creator: "@fresnelphotography",
    title: SITE_TITLE,
    description:
      "Archival photography portfolio focused on intentional storytelling and cinematic visuals.",
    images: [
      {
        url: OG_IMAGE,
        alt: `${SITE_NAME} — Portfolio`,
      },
    ],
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
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f5f4ef" },
    { media: "(prefers-color-scheme: dark)", color: "#191816" },
  ],
}

function sanitizeJsonLd(value: unknown): string {
  return JSON.stringify(value).replace(/</g, "\\u003c")
}

const jsonLdGraph = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE_URL}/#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL },
        { "@type": "ListItem", position: 2, name: "Gallery", item: `${SITE_URL}/gallery` },
        { "@type": "ListItem", position: 3, name: "Contact", item: `${SITE_URL}/contact` },
      ],
    },
    {
      "@type": "Person",
      "@id": `${SITE_URL}/#person`,
      name: "Bhaskar",
      alternateName: "Fresnel",
      url: SITE_URL,
      sameAs: [
        "https://www.instagram.com/fresnelphotography/",
        "https://bhaskar.xyz",
      ],
      jobTitle: "Photographer",
      worksFor: { "@id": `${SITE_URL}/#business` },
      description: SITE_DESCRIPTION,
    },
    {
      "@type": ["LocalBusiness", "ProfessionalService"],
      "@id": `${SITE_URL}/#business`,
      name: SITE_NAME,
      alternateName: "Fresnel",
      image: [`${SITE_URL}${OG_IMAGE}`],
      url: SITE_URL,
      address: {
        "@type": "PostalAddress",
        streetAddress: "Bengaluru",
        addressLocality: "Bengaluru",
        addressRegion: "Karnataka",
        postalCode: "560001",
        addressCountry: "IN",
      },
      priceRange: "$$",
      founder: { "@id": `${SITE_URL}/#person` },
      knowsAbout: [
        "Photography",
        "Archival Storytelling",
        "Cinematic Visuals",
        "Editorial Photography",
      ],
    },
  ],
}

const safeJsonLd = sanitizeJsonLd(jsonLdGraph)

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("fresnel-theme");var d=s?s==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;var r=document.documentElement;if(d)r.classList.add("dark");if(s==="light")r.classList.add("light");var m=document.querySelector('meta[name="color-scheme"]');if(m)m.content=s||"light dark";}catch(e){}})();`

export default function RootLayout({
  children,
}: {
  readonly children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      className={`${syne.variable} ${epilogue.variable} ${plexMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <meta name="color-scheme" content="light dark" />
        <script
          dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: safeJsonLd }}
        />
      </head>
      <body className="min-h-svh font-sans bg-background text-foreground grain">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded focus:bg-background focus:px-4 focus:py-2 focus:text-foreground focus:outline focus:outline-2 focus:outline-ring"
        >
          Skip to content
        </a>

        <SmoothScroll>
          <Particles />
          <BackToTop />
          <CommandPalette />
          <div className="relative z-[2] flex min-h-svh flex-col">
            <main id="main-content" className="flex-1">
              {children}
            </main>
          </div>
        </SmoothScroll>
      </body>
    </html>
  )
}