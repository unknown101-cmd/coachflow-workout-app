import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { StarryBackground } from "@/components/StarryBackground";
import { Chatbot } from "@/components/Chatbot";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CoachFlow - Professional Workout Tracking & Coaching Platform",
  description:
    "A high-performance, data-driven platform for strength coaches to program workouts and track client performance.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col w-full overflow-x-hidden bg-background">
        <StarryBackground />
        <div className="relative z-10 flex-1 flex flex-col w-full">
          <Providers>{children}</Providers>
        </div>
        <Chatbot />
      </body>
    </html>
  );
}
