import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RealHouse",
  description: "A clear, shared view of every home deal, for agents and their clients.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
