import type { Metadata } from "next";
import type { ReactNode } from "react";

import "./globals.css";

const description =
  "Operational event board that runs entirely in the browser. Filter the event list, read the volume chart, and acknowledge or resolve the selected event.";

const thumbnail = {
  url: "/og.png",
  width: 1200,
  height: 630,
  alt: "Relay",
};

const siteUrl = new URL(
  `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL ?? "nikolaslopes-relay.vercel.app"}`,
);

export const metadata: Metadata = {
  metadataBase: siteUrl,
  title: "Relay",
  description,
  applicationName: "Relay",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: "Relay",
    description,
    type: "website",
    url: siteUrl,
    images: [thumbnail],
  },
  twitter: {
    card: "summary_large_image",
    title: "Relay",
    description,
    images: [thumbnail],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-bg text-ink font-sans antialiased">{children}</body>
    </html>
  );
}
