import type { Metadata } from "next";
import { CustomCursor } from "@/components/custom-cursor";
import { SiteIntro } from "@/components/site-intro";
import {
  Manrope,
  Cal_Sans,
  Khula,
  Konkhmer_Sleokchher,
} from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});
const calSans = Cal_Sans({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-cal",
  display: "swap",
  adjustFontFallback: false,
});
const khula = Khula({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-khula",
  display: "swap",
});
const konkhmer = Konkhmer_Sleokchher({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-konkhmer",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Sujal Work — UI/UX & Product Designer",
  description:
    "Sujal Amreliya is a UI/UX and product designer creating intuitive, accessible digital experiences for web and mobile.",
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
  ),
  alternates: { canonical: "/" },
  openGraph: {
    title: "Sujal Work — UI/UX & Product Designer",
    description: "Empathetic designer who crafts intuitive experiences.",
    type: "website",
    locale: "en_US",
    siteName: "Sujal Work",
  },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/assets/sujal-logo.svg" },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${manrope.variable} ${calSans.variable} ${khula.variable} ${konkhmer.variable}`}
    >
      <body>
        <SiteIntro>
          <a className="skip-link" href="#main">
            Skip to content
          </a>
          {children}
          <CustomCursor />
        </SiteIntro>
      </body>
    </html>
  );
}
