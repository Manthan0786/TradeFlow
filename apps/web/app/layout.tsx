import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TradeFlow | Trust Infrastructure For Skill Exchange",
  description:
    "TradeFlow is building the trust layer for skill exchange with structured agreements, transparent milestones, and portable reputation.",
  openGraph: {
    title: "TradeFlow | Trust Infrastructure For Skill Exchange",
    description:
      "Explore the problem, mission, and vision behind TradeFlow's mobile-first skill exchange network.",
    type: "website"
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
