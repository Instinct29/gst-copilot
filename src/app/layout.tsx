import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "GST Exception Resolution Copilot",
  description: "From status-based rules to evidence-based resolution. A prototype for a Masters India APM assignment.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
