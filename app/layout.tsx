import type { Metadata, Viewport } from "next";
import { Anton, Montserrat, Mr_Dafoe, Yatra_One } from "next/font/google";
import { EVENT, coupleNames } from "./_lib/event-config";
import "./globals.css";

const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400" });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });
const dafoe = Mr_Dafoe({ variable: "--font-dafoe", subsets: ["latin"], weight: "400" });
const yatra = Yatra_One({ variable: "--font-yatra", subsets: ["devanagari", "latin"], weight: "400" });

const title = `${EVENT.title.join(" ")} · ${coupleNames}`;
const description = `You're invited! Join ${coupleNames} for a ${EVENT.title.join(" ")} on ${EVENT.dayLabel}, ${EVENT.dateLabel} at ${EVENT.timeLabel.replace(" onwards", "")}, ${EVENT.venue.name}, ${EVENT.venue.city}.`;

/**
 * Sharing tags. The preview image comes from app/opengraph-image.tsx and the
 * icons from app/icon.svg + app/apple-icon.tsx (Next adds those tags itself).
 * 🌐 Link previews need absolute URLs: on Vercel this is automatic; elsewhere
 * set NEXT_PUBLIC_SITE_URL (e.g. https://mann-srushti.com) at build time.
 */
export const metadata: Metadata = {
  ...(process.env.NEXT_PUBLIC_SITE_URL ? { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL) } : {}),
  title,
  description,
  applicationName: title,
  keywords: ["sangeet", "wedding", "invitation", EVENT.couple.groomFull, EVENT.couple.brideFull, EVENT.venue.city],
  authors: [{ name: EVENT.hosts }],
  robots: { index: false, follow: false }, // a private invite: keep it out of search results
  openGraph: {
    type: "website",
    siteName: title,
    title: `${coupleNames} · ${EVENT.title.join(" ")} 🪩`,
    description: `${EVENT.dayLabel}, ${EVENT.dateLabel} · ${EVENT.timeLabel} · ${EVENT.venue.name}, ${EVENT.venue.city}`,
    locale: "en_IN",
    url: "/",
  },
  twitter: {
    card: "summary_large_image",
    title: `${coupleNames} · ${EVENT.title.join(" ")} 🪩`,
    description: `${EVENT.dayLabel}, ${EVENT.dateLabel} · ${EVENT.venue.name}, ${EVENT.venue.city}`,
  },
  appleWebApp: { title: coupleNames, statusBarStyle: "black-translucent" },
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#0a0a10",
  viewportFit: "cover",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${anton.variable} ${montserrat.variable} ${dafoe.variable} ${yatra.variable} antialiased`}>
      <body className="min-h-dvh font-sans">{children}</body>
    </html>
  );
}
