import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Inter } from "next/font/google";
import { Toaster } from "sonner";
import "./globals.css";

const geist = Geist({
  variable: "--font-geist",
  subsets: ["latin"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(appUrl),
  title: {
    default: "VERSZ — Your business. Connected. Automated.",
    template: "%s — VERSZ",
  },
  description:
    "Manage conversations, content and customer workflows across Instagram, Facebook and WhatsApp from one intelligent workspace.",
  applicationName: "VERSZ",
  keywords: [
    "social media management",
    "Instagram business",
    "WhatsApp Business",
    "Facebook Pages",
    "unified inbox",
    "business automation",
  ],
  openGraph: {
    type: "website",
    siteName: "VERSZ",
    title: "VERSZ — Your business. Connected. Automated.",
    description:
      "One workspace for Instagram, Facebook and WhatsApp operations: publishing, conversations, automation, CRM and analytics.",
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f5f4f0",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geist.variable} ${inter.variable} ${geistMono.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-ink focus:bg-surface focus:px-3 focus:py-2 focus:text-sm"
        >
          Skip to content
        </a>
        {children}
        <Toaster
          position="bottom-right"
          toastOptions={{
            className:
              "!rounded-none !border !border-line-strong !bg-surface !text-ink !font-sans !text-sm !shadow-none",
          }}
        />
      </body>
    </html>
  );
}
