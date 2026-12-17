import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ampilio — Campaign Analytics",
  description:
    "Track outbound sequence performance, engagement funnel conversion, and campaign health across active outreach workflows.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full bg-[var(--color-paper)] text-[var(--color-ink)]">
        {children}
      </body>
    </html>
  );
}
