import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Kho LiteOne - Cloud MVP",
  description: "Warehouse operations MVP for material requests, stock in/out, and inventory alerts."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
