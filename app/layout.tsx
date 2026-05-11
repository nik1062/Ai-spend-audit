import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SpendLens — AI Tool Spend Audit",
  description:
    "Find out exactly where your startup is overspending on AI tools. Free audit in 2 minutes. No login required.",
  openGraph: {
    title: "SpendLens — AI Tool Spend Audit",
    description: "Free AI tool spend audit for startups. No login required.",
    type: "website",
    images: [{ url: "/og-default.png", width: 1200, height: 630 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "SpendLens — AI Tool Spend Audit",
    description: "Free AI tool spend audit. Find out if you're overpaying.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Space+Mono:wght@400;700&family=Syne:wght@400;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="bg-[#0a0a0f] text-[#e8e4d9] antialiased">{children}</body>
    </html>
  );
}
