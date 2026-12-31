import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ArenaForge Studio",
  description: "3D venue design and collaborative seating.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
