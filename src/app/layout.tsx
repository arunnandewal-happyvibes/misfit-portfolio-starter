import type { Metadata } from "next";
import { Archivo_Black, Bricolage_Grotesque, Figtree, IBM_Plex_Mono, IBM_Plex_Sans, Kalam, Mukta, Newsreader, Nunito, Public_Sans, Work_Sans } from "next/font/google";
import "./portfolio.css";
import "./admin.css";

// Fonts are downloaded once at build time and served from your own site, so visitors are
// not tracked by a font service. A browser only fetches the fonts a page really uses.
const bricolage = Bricolage_Grotesque({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-bricolage" });
const figtree = Figtree({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-figtree" });
const newsreader = Newsreader({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-newsreader" });
const publicSans = Public_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-public" });
const plexMono = IBM_Plex_Mono({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "600"], variable: "--f-plexmono" });
const plexSans = IBM_Plex_Sans({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "600"], variable: "--f-plexsans" });
const nunito = Nunito({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-nunito" });
const archivo = Archivo_Black({ subsets: ["latin"], display: "swap", preload: false, weight: "400", variable: "--f-archivo" });
const workSans = Work_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--f-work" });
const kalam = Kalam({ subsets: ["latin"], display: "swap", preload: false, weight: "700", variable: "--f-kalam" });
const mukta = Mukta({ subsets: ["latin"], display: "swap", preload: false, weight: ["400", "700"], variable: "--f-mukta" });
const fonts = [bricolage, figtree, newsreader, publicSans, plexMono, plexSans, nunito, archivo, workSans, kalam, mukta].map((f) => f.variable).join(" ");

export const dynamic = "force-dynamic"; // each page gets its own security nonce
export const metadata: Metadata = { title: "Portfolio" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en" className={fonts}><body>{children}</body></html>;
}
