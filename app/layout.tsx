import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Self-Reliance Plan",
  description: "A private, printable plan to organize needs, resources, and next steps.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
