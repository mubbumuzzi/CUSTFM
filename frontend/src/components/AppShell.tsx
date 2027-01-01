"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MobileBottomNav from "@/components/MobileBottomNav";
import GoogleReviewsModal from "@/components/GoogleReviewsModal";
import ToastBanner from "@/components/ToastBanner";
import InteractiveBookingModal from "@/components/InteractiveBookingModal";
import TrackOrderModal from "@/components/TrackOrderModal";
import FloatingWhatsAppButton from "@/components/FloatingWhatsAppButton";
import FloatingAIAssistant from "@/components/FloatingAIAssistant";

/**
 * Renders the clean standalone customer experience on `/` without duplicating
 * the legacy header/footer/floating widgets, while preserving them on SEO subpages.
 */
export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isStandalone = pathname === "/" || pathname === "/owner";

  if (isStandalone) {
    return (
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
    );
  }

  return (
    <>
      <ToastBanner />
      <Header />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <Footer />
      <FloatingWhatsAppButton />
      <FloatingAIAssistant />
      <MobileBottomNav />
      <GoogleReviewsModal />
      <InteractiveBookingModal />
      <TrackOrderModal />
    </>
  );
}
