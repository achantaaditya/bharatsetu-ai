import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { LanguageProvider } from "@/lib/language-context";
import { Navbar } from "@/components/Navbar";
import { AuthGuard } from "@/components/AuthGuard";
import { CustomCursor } from "@/components/CustomCursor";
import { PageTransition } from "@/components/PageTransition";
import { NotificationPermissionPrompt } from "@/components/NotificationPermissionPrompt";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "BharatSetu AI | Technology that connects every citizen to a better India",
  description: "Unified AI-powered digital public infrastructure for scheme discovery, smart grievance resolution, and Viksit Bharat 2047 open innovation.",
  keywords: [
    "BharatSetu AI",
    "Viksit Bharat 2047",
    "Digital India",
    "Citizen Grievances",
    "Government Schemes",
    "AI Redressal",
    "Public Services"
  ],
  authors: [{ name: "BharatSetu AI Team" }],
  openGraph: {
    title: "BharatSetu AI — Viksit Bharat 2047 Innovation Challenge",
    description: "Technology that connects every citizen to a better India through transparent AI civic routing and public scheme discovery.",
    url: "https://bharatsetu-ai-ten.vercel.app",
    siteName: "BharatSetu AI",
    locale: "en_IN",
    type: "website"
  },
  twitter: {
    card: "summary_large_image",
    title: "BharatSetu AI | Viksit Bharat 2047",
    description: "Technology that connects every citizen to a better India."
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50 min-h-screen flex flex-col font-sans`}>
        <CustomCursor />
        <AuthProvider>
          <LanguageProvider>
            <Navbar />
            <AuthGuard>
              <main className="flex-1 flex flex-col">
                <PageTransition>{children}</PageTransition>
              </main>
              <NotificationPermissionPrompt />
            </AuthGuard>
            <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-white text-sm">BharatSetu AI</span>
                    <span className="text-slate-600">|</span>
                    <span className="text-slate-400">Technology that connects every citizen to a better India</span>
                  </div>
                  <p className="text-[11px] text-slate-500 text-center md:text-right max-w-xl">
                    PS-15: Open Innovation Platform for Viksit Bharat 2047. Grounded in verified Indian public welfare schemes and transparent municipal grievance redressal.
                  </p>
                </div>
              </div>
            </footer>
          </LanguageProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
