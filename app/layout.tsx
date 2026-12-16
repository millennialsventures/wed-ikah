import type { Metadata } from "next";
import { Amiri, Libre_Baskerville, Playfair_Display } from "next/font/google";
import "./globals.css";

// Plain/body text and bold structural text (the countdown digits) —
// matches the font used for the same roles on the sibling wed-nisah site.
const baskerville = Libre_Baskerville({
  variable: "--font-baskerville",
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
});

// Names and decorative headings, always italic — matches the font used for
// the same role on the sibling wed-nisah site.
const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin"],
  weight: "400",
  style: "italic",
  display: "swap",
});

// The Bismillah line — a proper Arabic-script typeface instead of the
// Latin body font rendering the Arabic glyphs by fallback.
const amiri = Amiri({
  variable: "--font-amiri",
  subsets: ["arabic"],
  weight: "400",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Syafikah & Izzat · 23 Januari 2027",
  description:
    "Jemputan Majlis Perkahwinan Nurul Syafikah Binti Kamaruzaini & Mohammad Izzat Bin Mohammad Zahir — 23 Januari 2027, Tiffany Suite Magica Subang Hall, Star Avenue Lifestyle Mall, Shah Alam.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html lang="ms" className={`${baskerville.variable} ${playfair.variable} ${amiri.variable}`}>
      <body>{children}</body>
    </html>
  );
}
