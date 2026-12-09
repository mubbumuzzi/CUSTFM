import React from "react";
import type { Metadata } from "next";
import SpecializedLandingTemplate from "@/components/SpecializedLandingTemplate";

export const metadata: Metadata = {
  title: { absolute: "Samsung Mobile Repair Hyderabad | Famous Mobiles" },
  description:
    "Samsung Galaxy AMOLED screen, green-line, battery & Type-C charging repair in Hyderabad. 30–60 min doorstep service across Manikonda, Gachibowli & Shaikpet.",
  alternates: {
    canonical: "https://famousmobiles.com/services/samsung-repair-hyderabad",
  },
};

export default function SamsungRepairHyderabadPage() {
  return (
    <SpecializedLandingTemplate
      config={{
        slugPath: "/services/samsung-repair-hyderabad",
        breadcrumbParent: { label: "Services", href: "/services" },
        badge: "Samsung Galaxy Specialist • Hyderabad",
        h1: "Samsung Mobile Repair in Hyderabad — AMOLED & Battery",
        intro:
          "Broken Dynamic AMOLED display, green/pink vertical line, swollen battery, or moisture-alert USB-C port on your Samsung Galaxy? Get transparent doorstep or walk-in repairs in West Hyderabad with pre-tested OEM-grade parts and up to 8 months warranty.",
        serviceType: "Samsung Smartphone Repair",
        turnaround: "30–60 Min Doorstep / Walk-In",
        warranty: "Up to 8 Months Warranty",
        bookingBrandParam: "Samsung",
        modelsTitle: "Supported Samsung Galaxy Series",
        models: [
          "Galaxy S24 / S24 Ultra / S23 / S23 Ultra",
          "Galaxy S22 / S21 / S21 FE Series",
          "Galaxy Z Fold & Z Flip Series",
          "Galaxy A55 / A54 / A35 / A34 / A15",
          "Galaxy M34 / M54 / F54 Series",
          "Galaxy Note 20 / Note 10 Series",
        ],
        repairsTitle: "Samsung Galaxy Repair Services",
        repairs: [
          {
            title: "AMOLED & Green-Line Display Replacement",
            detail:
              "Restore 120Hz Dynamic AMOLED clarity, in-display fingerprint calibration, and touch responsiveness with OEM Service Pack or high-grade panels.",
          },
          {
            title: "Samsung Battery & Fast-Charge Fix",
            detail:
              "Replace degraded or bulging batteries causing overheating or rapid drop-offs, restoring Super Fast Charging stability.",
          },
          {
            title: "USB-C Port & Moisture Alert Repair",
            detail:
              "Fix persistent moisture warnings, loose Type-C cables, and sub-board charging faults in 25–35 minutes.",
          },
          {
            title: "Software, Bootloop & Water Damage",
            detail:
              "Recover phones stuck on the Samsung logo or exposed to rain/spills with ultrasonic board cleaning and data-safe diagnostics.",
          },
        ],
        faqs: [
          {
            q: "Does the in-display fingerprint sensor work after Samsung screen replacement?",
            a: "Yes. On OEM Service Pack displays, ultrasonic and optical in-display fingerprint sensors are calibrated and tested with you before payment.",
          },
          {
            q: "Can you fix Samsung phones at my office or gated community in Gachibowli?",
            a: "Yes. We serve Gachibowli, DLF, Raidurg, Manikonda, Lanco Hills, and Alkapur Township with MyGate/NoBrokerHood technician gate-pass details.",
          },
          {
            q: "Do I pay anything upfront for a Samsung repair inspection?",
            a: "No. Your first doorstep inspection within 6 km is ₹0, and you pay via UPI, cash, or card only after testing the repaired phone.",
          },
        ],
      }}
    />
  );
}
