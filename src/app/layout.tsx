import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Fraunces } from "next/font/google";
import { ToastProvider } from "@/components/ui/Toast";
import "./globals.css";

const sans = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://www.yourschoolholidays.com"),
  title: {
    default: "YourSchoolHolidays.com — Discover something amazing to do with your kids",
    template: "%s | YourSchoolHolidays.com",
  },
  description:
    "Discover free and paid school holiday activities, camps, events and experiences near you — personalised for your family.",
  openGraph: {
    type: "website",
    siteName: "YourSchoolHolidays.com",
    title: "YourSchoolHolidays.com — Discover something amazing to do with your kids",
    description:
      "Discover free and paid school holiday activities, camps, events and experiences near you — personalised for your family.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${sans.variable} ${display.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-paper text-ink-900">
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
