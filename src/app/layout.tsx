import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { ThemeProvider, BreakProvider } from "@/context/theme";
import { SessionProvider } from "@/context/session";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "H-1B Tracker — Community Data",
  description: "Track H-1B lottery and processing outcomes shared by the community.",
  verification: {
    google: "6sbDSuKlcktIZuDDRsUGUqaR6QJ9sGGNMaaaB3DH998",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <SessionProvider>
          <ThemeProvider>
            <BreakProvider>
              {children}
            </BreakProvider>
          </ThemeProvider>
        </SessionProvider>
      </body>
    </html>
  );
}