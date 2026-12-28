import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import "./animations.css";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CommandPalette from "@/components/CommandPalette";
import LazyToaster from "@/components/LazyToaster";
import BorderGlow from "@/components/motion/BorderGlow";
import { themeScript } from "@/lib/theme";

const sans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Oscar Ramos",
  description: "Software engineer building full-stack web applications.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={sans.variable}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex flex-col min-h-screen bg-background text-foreground font-sans antialiased">
        <Navbar />
        <main className="flex-grow">{children}</main>
        <Footer />
        <CommandPalette />
        <LazyToaster />
        <BorderGlow />
      </body>
    </html>
  );
}
