import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ShasthyoArchive — Personal Health Dashboard",
  description:
    "Interactive personal health record dashboard with multi-layer anatomical viewer, clinical biomarkers, and cardiovascular analytics.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={plusJakarta.variable}>
      <head>
        <link
          rel="preload"
          href="/models/anatomy-male.glb"
          as="fetch"
          crossOrigin="anonymous"
        />
      </head>
      <body className="font-sans bg-[#ECEEF3] text-[#141519] antialiased selection:bg-[#9D7BFF]/20">
        {children}
      </body>
    </html>
  );
}
