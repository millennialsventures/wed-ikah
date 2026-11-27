import type { Metadata } from "next";
import { Cormorant_Garamond, Montserrat, Pinyon_Script } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const pinyonScript = Pinyon_Script({
  variable: "--font-pinyon",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

// Used only for the countdown digits — the demo video shows a bold
// geometric sans there instead of the body's Cormorant Garamond serif.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Syafikah & Izzat · 23 Januari 2027",
  description:
    "Jemputan Majlis Perkahwinan Nurul Syafikah Binti Kamaruzaini & Mohammad Izzat Bin Mohammad Zahir — 23 Januari 2027, Magica Tiffany Hall, Star Avenue.",
};

export default function RootLayout({
  children,
}: LayoutProps<"/">) {
  return (
    <html lang="ms" className={`${cormorant.variable} ${pinyonScript.variable} ${montserrat.variable}`}>
      <body>{children}</body>
    </html>
  );
}
