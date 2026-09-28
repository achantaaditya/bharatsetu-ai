import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";
import { LanguageProvider } from "@/lib/language-context";
import { Navbar } from "@/components/Navbar";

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
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased bg-slate-50 min-h-screen flex flex-col font-sans`}>
        <AuthProvider>
          <LanguageProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <footer className="bg-slate-900 text-slate-400 text-xs py-8 border-t border-slate-800">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                  <div className="flex items-center space-x-2">
                    <span className="font-extrabold text-white text-sm">BharatSetu AI</span>
                    <span className="text-slate-600">|</span>
                    <span className="text-slate-400">Viksit Bharat 2047 Innovation Prototype</span>
                  </div>
                  <p className="text-[11px] text-slate-500 text-center md:text-right max-w-xl">
                    Independent hackathon prototype platform for the Viksit Bharat 2047 Open Innovation Challenge.
                    Does not claim official government affiliation. Verify official scheme details with authorized sources.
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
