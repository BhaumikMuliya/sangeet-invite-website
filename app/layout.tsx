import type { Metadata, Viewport } from "next";
import { Anton, Montserrat, Mr_Dafoe, Yatra_One } from "next/font/google";
import { EVENT, coupleNames } from "./_lib/event-config";
import "./globals.css";

const anton = Anton({ variable: "--font-anton", subsets: ["latin"], weight: "400" });
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"] });
const dafoe = Mr_Dafoe({ variable: "--font-dafoe", subsets: ["latin"], weight: "400" });
const yatra = Yatra_One({ variable: "--font-yatra", subsets: ["devanagari", "latin"], weight: "400" });

export const metadata: Metadata = {
  title: `${EVENT.title.join(" ")} · ${coupleNames}`,
  description: `Join us for a ${EVENT.title.join(" ")}: ${EVENT.dayLabel}, ${EVENT.dateLabel} at ${EVENT.venue.name}, ${EVENT.venue.city}.`,
  openGraph: {
    title: `${coupleNames} · ${EVENT.title.join(" ")}`,
    description: `${EVENT.dateLabel} · ${EVENT.venue.name}, ${EVENT.venue.city}`,
  },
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
