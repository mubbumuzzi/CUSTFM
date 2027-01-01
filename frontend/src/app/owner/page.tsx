import React from "react";
import type { Metadata } from "next";
import OwnerDashboard from "@/components/OwnerDashboard";

export const metadata: Metadata = {
  title: "Owner Dashboard | Famous Mobiles",
  robots: { index: false, follow: false },
};

export default function OwnerPage() {
  return <OwnerDashboard />;
}
