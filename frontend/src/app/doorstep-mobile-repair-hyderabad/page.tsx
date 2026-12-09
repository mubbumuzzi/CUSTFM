import React from "react";
import type { Metadata } from "next";
import SpecializedLandingTemplate from "@/components/SpecializedLandingTemplate";

export const metadata: Metadata = {
  title: { absolute: "Doorstep Mobile Repair Hyderabad | Famous Mobiles" },
  description:
    "Mobile repair at home & 6 km free pickup and delivery in Hyderabad (Manikonda, Shaikpet, Gachibowli, Narsingi, Tolichowki). Open 10 AM – 1 AM. ₹0 first visit.",
  alternates: {
    canonical: "https://famousmobiles.com/doorstep-mobile-repair-hyderabad",
  },
};

export default function DoorstepMobileRepairHyderabadPage() {
  return (
    <SpecializedLandingTemplate
      config={{
        slugPath: "/doorstep-mobile-repair-hyderabad",
        badge: "Home Service & 6 km Pickup • Open Till 1 AM",
        h1: "Doorstep Mobile Repair Service in Hyderabad",
        intro:
          "Skip traffic and repair-shop queues. Famous Mobiles sends an in-house certified technician straight to your home, apartment, or office within 6 km of our Shaikpet / Manikonda hub—or provides free pickup & drop for complex motherboard and water-damage repairs.",
        serviceType: "Doorstep Mobile Repair & Pickup Delivery",
        turnaround: "15–45 Min Technician Arrival",
        warranty: "₹0 First Visit • Zero Passcode",
        modelsTitle: "West Hyderabad Doorstep & Pickup Coverage",
        models: [
          "Manikonda & Lanco Hills",
          "Alkapur Township & OU Colony",
          "Shaikpet & Puppalaguda",
          "Gachibowli & DLF Cybercity",
          "Raidurg & Financial District Edge",
          "Narsingi, Kokapet & Tolichowki",
        ],
        repairsTitle: "How Home Repair & Pickup Works",
        repairs: [
          {
            title: "15–45 Min On-Site Home Repair",
            detail:
              "Screen, battery, and charging port replacements are completed live at your doorstep in 30–60 minutes while you watch.",
          },
          {
            title: "Free 6 km Pickup & Delivery",
            detail:
              "For water-damage ultrasonic cleaning or micro-soldering IC work, we pick up your device, repair it at our Shaikpet lab, and return it in 2–3 hours.",
          },
          {
            title: "MyGate & NoBrokerHood Ready",
            detail:
              "We share our technician's name and phone number right after booking so gated-community security approval takes seconds.",
          },
          {
            title: "Pay Only After Inspection",
            detail:
              "₹0 advance payment. Test touch, display, camera, and charging after repair, then pay via UPI (GPay/PhonePe), Cash, or Card.",
          },
        ],
        faqs: [
          {
            q: "Is there any visiting charge for doorstep mobile repair in Hyderabad?",
            a: "Your first doorstep inspection within our 6 km radius around Shaikpet / Manikonda is completely ₹0 free—even if you decide not to proceed after diagnosis.",
          },
          {
            q: "What timings are available for mobile repair at home?",
            a: "We operate daily from 10:00 AM to 1:00 AM (365 days), making us one of the only doorstep & walk-in mobile repair hubs open late night in Hyderabad.",
          },
          {
            q: "Which phone brands do you repair at home?",
            a: "We carry parts for Apple iPhone, Samsung Galaxy, OnePlus, Google Pixel, Vivo, Xiaomi/Redmi, Realme, iQOO, and Motorola.",
          },
        ],
      }}
    />
  );
}
