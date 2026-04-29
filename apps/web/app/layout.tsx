import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TradeFlow | Skill exchange with trust",
  description:
    "TradeFlow helps people exchange skills with trust, structure, and clear collaboration.",
  openGraph: {
    title: "TradeFlow | Skill exchange with trust",
    description:
      "Discover TradeFlow's mission, vision, and the problem we solve for skill-based trade.",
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
