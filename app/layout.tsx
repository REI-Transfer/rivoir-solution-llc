import type React from "react"
import type { Metadata } from "next"
import { Plus_Jakarta_Sans, Bebas_Neue } from "next/font/google"
import { Analytics } from "@vercel/analytics/next"
import { FacebookPixel } from "@/components/tracking/facebook-pixel"
import config from "@/lib/config"
import { GoFunnelTracking } from "@/components/tracking/gofunnel-tracking"
import "./globals.css"

const plusJakartaSans = Plus_Jakarta_Sans({ subsets: ["latin"] })
// Condensed display face for section headings (grumpyhare reference layout, as on Sellers Choice).
const bebasNeue = Bebas_Neue({ subsets: ["latin"], weight: "400", variable: "--font-display" })

export const metadata: Metadata = {
  title: config.metaTitle,
  description: config.metaDescription,
  // Ad landing page: keep it out of Google so it doesn't compete with the client's main site.
  // Meta ads, pixel and form are unaffected. Don't add a robots.txt Disallow: Google must crawl to see noindex.
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const accent = config.accentColor

  return (
    <html lang="en">
      <head>
        {/* Inject brand accent color as CSS variable — used as var(--accent) throughout */}
        <style dangerouslySetInnerHTML={{
          __html: `:root { --accent: ${accent}; --primary: ${accent}; --primary-foreground: oklch(0.985 0 0); }`
        }} />
      </head>
      <body className={`font-sans antialiased ${plusJakartaSans.className} ${bebasNeue.variable}`}>
        <GoFunnelTracking />
        <FacebookPixel />
        {children}
        <Analytics />
      </body>
    </html>
  )
}
