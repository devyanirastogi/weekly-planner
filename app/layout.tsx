import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The Ledger — AI Weekly Planner",
  description: "Turn your tasks and deadlines into a realistic weekly schedule.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
