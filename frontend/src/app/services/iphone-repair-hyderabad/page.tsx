import React from "react";
import type { Metadata } from "next";
import SpecializedLandingTemplate from "@/components/SpecializedLandingTemplate";

export const metadata: Metadata = {
  title: { absolute: "iPhone Repair in Hyderabad | Famous Mobiles" },
  description:
    "Doorstep iPhone screen, battery, Face ID & charging port repair in Hyderabad (Manikonda, Shaikpet, Gachibowli). Zero passcode, OEM-grade OLED, open till 1 AM.",
  alternates: {
    canonical: "https://famousmobiles.com/services/iphone-repair-hyderabad",
  },
};

export default function IphoneRepairHyderabadPage() {
  return (
    <SpecializedLandingTemplate
      config={{
        slugPath: "/services/iphone-repair-hyderabad",
        breadcrumbParent: { label: "Services", href: "/services" },
        badge: "Apple iPhone Specialist • Hyderabad",
        h1: "iPhone Repair in Hyderabad — Doorstep & Walk-In",
        intro:
          "Cracked Super Retina XDR OLED, fast-draining battery, or loose Lightning/USB-C port? Famous Mobiles repairs iPhones in 30–60 minutes right at your doorstep across Manikonda, Shaikpet, Gachibowli, Narsingi & Tolichowki—or at our Shaikpet Main Road workshop open daily till 1:00 AM.",
        serviceType: "Apple iPhone Repair",
        turnaround: "30–60 Min Doorstep / Walk-In",
        warranty: "Up to 8 Months Warranty",
        bookingBrandParam: "iPhone",
        modelsTitle: "Supported Apple iPhone Models",
        models: [
          "iPhone 16 / 16 Pro / 16 Pro Max",
          "iPhone 15 / 15 Plus / 15 Pro Max",
          "iPhone 14 / 14 Pro / 14 Pro Max",
          "iPhone 13 / 13 Mini / 13 Pro Max",
          "iPhone 12 / 12 Pro / 12 Pro Max",
          "iPhone 11 / XR / XS / SE Series",
        ],
        repairsTitle: "Popular iPhone Repairs in Hyderabad",
        repairs: [
          {
            title: "iPhone OLED & Display Replacement",
            detail:
              "Precision glass/OLED swaps preserving True Tone and Face ID flex cables. Choose between OEM Service Pack and Premium Grade panels.",
          },
          {
            title: "iPhone Battery Replacement",
            detail:
              "Fix rapid battery drain, swollen cells, and unexpected shutdowns with certified high-capacity batteries backed by up to 8 months warranty.",
          },
          {
            title: "Lightning & USB-C Charging Port",
            detail:
              "Resolve slow charging, loose cable connection, or liquid-detected port alerts with microscopic cleaning or flex replacement.",
          },
          {
            title: "Back Glass, Camera & Motherboard IC",
            detail:
              "Laser-grade back glass restoration, blurry/shaking camera lens swaps, and logic board diagnostics with free 6 km pickup & drop.",
          },
        ],
        faqs: [
          {
            q: "Will my Face ID and True Tone still work after an iPhone screen replacement?",
            a: "Yes. Our technicians carefully transfer your original Face ID sensor assembly and program True Tone data so biometric unlock and display color calibration remain intact.",
          },
          {
            q: "Do I need to share my iPhone passcode for a doorstep repair?",
            a: "Never. Under our Zero Passcode Policy, you test touch, Face ID, and display yourself right in front of our technician—your photos and Apple ID stay 100% private.",
          },
          {
            q: "How fast can you repair my iPhone in Manikonda or Gachibowli?",
            a: "Technicians arrive within 15–45 minutes inside our 6 km Shaikpet/Manikonda hub radius and complete most screen or battery swaps in 30–60 minutes.",
          },
        ],
      }}
    />
  );
}
