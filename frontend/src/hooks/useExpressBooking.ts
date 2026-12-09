"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { submitBookingEnquiry, setAuthSession } from "@/lib/api";
import { detectGpsLocation, getStoredLocation } from "@/lib/gps";
import { getDynamicArrivalSlots, ArrivalSlotOption } from "@/lib/slots";
import {
  cleanIndianMobile,
  isValidIndianMobile,
  getPreselectedSlot,
  resolveFallbackAddress,
  buildBookingNotes,
} from "@/lib/expressBooking";
import { showFmToast } from "@/components/ToastBanner";

export interface UseExpressBookingOptions {
  initialAddress?: string;
  active?: boolean;
}

export interface SubmitExpressBookingParams {
  brandModel?: string;
  repairCategory: string;
  partGrade?: string;
  customerName?: string;
  customNotes?: string;
  toastMessage?: string;
  onSuccess?: () => void;
}

/**
 * Shared state and submission controller for all 1-step doorstep booking flows.
 */
export function useExpressBooking(options: UseExpressBookingOptions = {}) {
  const { initialAddress = "", active = true } = options;
  const router = useRouter();

  const [mobileNumber, setMobileNumberState] = useState("");
  const [address, setAddress] = useState(initialAddress);
  const [gpsCoords, setGpsCoords] = useState<{ latitude?: number; longitude?: number }>({});
  const [gpsLocality, setGpsLocality] = useState<string | undefined>(undefined);
  const [detectingGps, setDetectingGps] = useState(false);

  const [slots, setSlots] = useState<ArrivalSlotOption[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("Express (15–45 Mins)");
  const [mygateRequested, setMygateRequested] = useState(false);

  const [errorMsg, setErrorMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!active) return;

    const freshSlots = getDynamicArrivalSlots();
    setSlots(freshSlots);
    setSelectedSlot(getPreselectedSlot(freshSlots));

    const storedLoc = getStoredLocation();
    if (storedLoc) {
      if (storedLoc.locality) {
        setGpsLocality(storedLoc.locality);
      }
      if (storedLoc.formattedAddress || storedLoc.locality) {
        setAddress((prev) => prev || storedLoc.formattedAddress || storedLoc.locality || "");
      }
      if (storedLoc.latitude && storedLoc.longitude) {
        setGpsCoords({ latitude: storedLoc.latitude, longitude: storedLoc.longitude });
      }
    }

    if (typeof window !== "undefined") {
      const savedMobile = localStorage.getItem("fm_latest_mobile");
      if (savedMobile) {
        setMobileNumberState((prev) => prev || cleanIndianMobile(savedMobile));
      }
    }
  }, [active]);

  const setMobileNumber = useCallback((raw: string) => {
    setMobileNumberState(cleanIndianMobile(raw));
    setErrorMsg("");
  }, []);

  const handleUseGps = useCallback(async () => {
    setDetectingGps(true);
    setErrorMsg("");
    try {
      const data = await detectGpsLocation();
      if (data.locality) {
        setGpsLocality(data.locality);
      }
      if (data.formattedAddress || data.locality) {
        setAddress(data.formattedAddress || data.locality);
        setGpsCoords({ latitude: data.latitude, longitude: data.longitude });
      }
    } catch {
      setErrorMsg("Unable to auto-detect GPS. Type your area or tap a quick society chip.");
    } finally {
      setDetectingGps(false);
    }
  }, []);

  const submitBooking = useCallback(
    async (params: SubmitExpressBookingParams) => {
      const cleanMobile = cleanIndianMobile(mobileNumber);
      if (!isValidIndianMobile(cleanMobile)) {
        setErrorMsg("Enter a valid 10-digit Indian mobile number (e.g., 98480 12345).");
        return false;
      }

      setSubmitting(true);
      setErrorMsg("");

      try {
        setAuthSession(`FM-SESSION-${cleanMobile}`, cleanMobile);

        const result = await submitBookingEnquiry({
          mobileNumber: cleanMobile,
          customerName: params.customerName?.trim() || undefined,
          brandModel: params.brandModel?.trim() || undefined,
          repairCategory: params.repairCategory,
          address: resolveFallbackAddress(address, gpsLocality),
          latitude: gpsCoords.latitude,
          longitude: gpsCoords.longitude,
          preferredTime: selectedSlot,
          issueDescription: buildBookingNotes({
            partGrade: params.partGrade,
            mygateRequested,
            customNotes: params.customNotes,
          }),
        });

        params.onSuccess?.();
        showFmToast(
          params.toastMessage || "Doorstep visit booked! Technician will call in 2 mins."
        );

        if (result?.bookingId) {
          router.push(`/booking-confirmation?id=${result.bookingId}`);
        }
        return true;
      } catch (err) {
        console.error("Booking submission error:", err);
        setErrorMsg("Failed to confirm booking. Please try again or call +91 90637 86751.");
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [mobileNumber, address, gpsLocality, gpsCoords, selectedSlot, mygateRequested, router]
  );

  return {
    mobileNumber,
    setMobileNumber,
    address,
    setAddress,
    detectingGps,
    handleUseGps,
    slots,
    selectedSlot,
    setSelectedSlot,
    mygateRequested,
    setMygateRequested,
    errorMsg,
    setErrorMsg,
    submitting,
    submitBooking,
  };
}
