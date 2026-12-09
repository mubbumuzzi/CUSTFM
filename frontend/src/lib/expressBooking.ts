import type { ArrivalSlotOption } from "./slots.ts";

/**
 * Strips non-digits and enforces a 10-digit cap for Indian mobile entry.
 */
export function cleanIndianMobile(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 10);
}

/**
 * Validates a 10-digit Indian mobile number starting with digits 6-9.
 */
export function isValidIndianMobile(mobile: string): boolean {
  return /^[6-9]\d{9}$/.test(cleanIndianMobile(mobile));
}

/**
 * Picks the earliest available slot value returned by getDynamicArrivalSlots().
 */
export function getPreselectedSlot(slots: ArrivalSlotOption[]): string {
  return slots[0]?.value || "Express (15–45 Mins)";
}

/**
 * Resolves a doorstep address with clean fallback when customer leaves address blank.
 */
export function resolveFallbackAddress(address: string, gpsLocality?: string): string {
  return address.trim() || gpsLocality?.trim() || "Manikonda, Hyderabad";
}

/**
 * Composes optional part grade, society gate-pass preference, and user notes.
 */
export function buildBookingNotes(opts: {
  partGrade?: string;
  mygateRequested?: boolean;
  customNotes?: string;
}): string | undefined {
  const parts: string[] = [];
  if (opts.partGrade?.trim()) {
    parts.push(`Part Grade: ${opts.partGrade.trim()}`);
  }
  if (opts.mygateRequested) {
    parts.push("MyGate / NoBrokerHood gate pass requested");
  }
  if (opts.customNotes?.trim()) {
    parts.push(opts.customNotes.trim());
  }
  return parts.length > 0 ? parts.join(" | ") : undefined;
}
