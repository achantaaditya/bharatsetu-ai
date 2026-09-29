"use client";

import AuthenticatedHomePage from "./home/page";

/**
 * Root Route (/) - Public Landing Page
 * 
 * Provides public platform overview, vision, and scheme highlights for visitors,
 * with seamless authentication entry points (Login with WhatsApp OTP / Register).
 */
export default function RootPage() {
  return <AuthenticatedHomePage />;
}
