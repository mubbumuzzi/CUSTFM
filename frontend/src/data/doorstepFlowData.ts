export type BrandName =
  | "Apple"
  | "Samsung"
  | "OnePlus"
  | "Google Pixel"
  | "Xiaomi / Redmi"
  | "Vivo"
  | "Oppo"
  | "Realme";

export const BRANDS: BrandName[] = [
  "Apple",
  "Samsung",
  "OnePlus",
  "Google Pixel",
  "Xiaomi / Redmi",
  "Vivo",
  "Oppo",
  "Realme",
];

export type IssueId =
  | "screen"
  | "battery"
  | "charging"
  | "camera-audio"
  | "software"
  | "water";

export interface IssueOption {
  id: IssueId;
  title: string;
  symptom: string;
  time: string;
  warranty: string;
  timeWarranty: string;
}

export const ISSUES: IssueOption[] = [
  {
    id: "screen",
    title: "Screen broken",
    symptom: "Cracked, lines, black screen, touch issue",
    time: "30 mins",
    warranty: "6 months warranty",
    timeWarranty: "30 mins · 6 months warranty",
  },
  {
    id: "battery",
    title: "Battery problem",
    symptom: "Drains fast or switches off suddenly",
    time: "20 mins",
    warranty: "8 months warranty",
    timeWarranty: "20 mins · 8 months warranty",
  },
  {
    id: "charging",
    title: "Not charging",
    symptom: "Loose cable or slow charging",
    time: "25 mins",
    warranty: "3 months warranty",
    timeWarranty: "25 mins · 3 months warranty",
  },
  {
    id: "camera-audio",
    title: "Camera / mic / speaker",
    symptom: "Blurry photos or unclear voice on calls",
    time: "30–45 mins",
    warranty: "3 months warranty",
    timeWarranty: "30–45 mins · 3 months warranty",
  },
  {
    id: "software",
    title: "Software / hanging",
    symptom: "Stuck on logo or keeps hanging",
    time: "30 mins",
    warranty: "Service support",
    timeWarranty: "30 mins · Service support",
  },
  {
    id: "water",
    title: "Water damage",
    symptom: "Fell in water, won't switch on",
    time: "Free pickup · 2–3 hrs",
    warranty: "3 months warranty",
    timeWarranty: "Free pickup · 2–3 hrs · 3 months warranty",
  },
];

export interface AreaOption {
  name: string;
  distance: string;
  eta: string;
}

export const AREAS: AreaOption[] = [
  { name: "Manikonda · Lanco Hills", distance: "1.4 km", eta: "15–25 mins" },
  { name: "Shaikpet · Puppalaguda", distance: "0.5 km", eta: "10–15 mins" },
  { name: "Alkapur Township", distance: "2.2 km", eta: "20–30 mins" },
  { name: "Tolichowki", distance: "3.1 km", eta: "25–35 mins" },
  { name: "Gachibowli · DLF", distance: "4.6 km", eta: "30–45 mins" },
  { name: "Narsingi · Kokapet", distance: "4.2 km", eta: "30–40 mins" },
  { name: "Raidurg · Financial District", distance: "5.3 km", eta: "35–45 mins" },
  { name: "Jubilee Hills · Film Nagar", distance: "5.8 km", eta: "35–45 mins" },
];

export const TIME_SLOTS: string[] = [
  "As soon as possible (15–45 mins)",
  "Today 12–2 PM",
  "Today 2–4 PM",
  "Today 4–6 PM",
  "Today 6–8 PM",
  "Today 8–10 PM",
  "Today 10 PM–12 AM",
  "Late night 12–1 AM",
];

export interface StageDefinition {
  key: number;
  label: string;
  shortLabel: string;
  description: string;
}

export const STAGES: StageDefinition[] = [
  {
    key: 0,
    label: "Booked",
    shortLabel: "Booked",
    description: "We received your free visit request.",
  },
  {
    key: 1,
    label: "Technician assigned",
    shortLabel: "Technician assigned",
    description: "Our own technician is confirmed with ID badge details.",
  },
  {
    key: 2,
    label: "On the way",
    shortLabel: "On the way",
    description: "Heading to your doorstep with sealed parts & tool kit.",
  },
  {
    key: 3,
    label: "Repairing",
    shortLabel: "Repairing",
    description: "Live repair in front of you — no passcode asked.",
  },
  {
    key: 4,
    label: "Done · Warranty active",
    shortLabel: "Done",
    description: "Tested, paid after check, warranty saved on your number.",
  },
];

export interface Technician {
  id: string;
  name: string;
  initial: string;
  role: string;
}

export const TECHNICIANS: Technician[] = [
  { id: "arif", name: "Arif S.", initial: "A", role: "Senior · screen & board" },
  { id: "imran", name: "Imran K.", initial: "I", role: "Battery & charging" },
  { id: "sandeep", name: "Sandeep R.", initial: "S", role: "Software & camera" },
];

export interface JobRecord {
  id: string;
  customerName: string;
  phoneMasked: string;
  // Internal lookup only — NEVER render unmasked on the customer view!
  phoneFull?: string;
  brand: BrandName;
  issueId: IssueId;
  issueTitle: string;
  partType: "Original part" | "Budget part";
  warranty: string;
  area: string;
  slot: string;
  addressNote?: string;
  stage: number; // 0..4
  technicianId: string;
  handshakeOtp?: string | null;
  quoteAmount?: number | null;
  quoteApproved?: boolean;
  // Owner-side only — NEVER render these on the customer view!
  ownerModel?: string;
  ownerPrice?: number | null;
}

export function mapBackendStatusToStage(statusCode?: string): number {
  switch (statusCode) {
    case "NEW_ENQUIRY":
    case "CUSTOMER_CONTACTED":
      return 0; // Booked
    case "APPOINTMENT_CONFIRMED":
    case "TECHNICIAN_ASSIGNED":
    case "PART_COLLECTED":
      return 1; // Technician assigned
    case "TECHNICIAN_ON_THE_WAY":
    case "TECHNICIAN_ARRIVED":
      return 2; // On the way
    case "DIAGNOSIS_COMPLETED":
    case "AWAITING_CUSTOMER_APPROVAL":
    case "REPAIR_IN_PROGRESS":
      return 3; // Repairing
    case "COMPLETED_AND_CLOSED":
      return 4; // Done · Warranty active
    default:
      return 0;
  }
}

export function nextBackendStatusFromStage(currentStage: number): string {
  switch (currentStage) {
    case 0:
      return "TECHNICIAN_ASSIGNED";
    case 1:
      return "TECHNICIAN_ON_THE_WAY";
    case 2:
      return "REPAIR_IN_PROGRESS";
    case 3:
    default:
      return "COMPLETED_AND_CLOSED";
  }
}

export const FAQ_ITEMS = [
  {
    q: "Is the visit really free?",
    a: "Yes. Your first doorstep visit within 6 km is completely free — even if you decide not to go ahead after we check your phone and share the exact price.",
  },
  {
    q: "What warranty do I get?",
    a: "Screen replacements carry up to 6 months warranty, battery replacements carry up to 8 months warranty, and charging & board repairs carry 3 months warranty. It is saved directly on your mobile number — no paper bill needed.",
  },
  {
    q: "Do I have to share my passcode?",
    a: "Never. Your phone stays private and the repair happens live right in front of you at your doorstep.",
  },
  {
    q: "How fast will you reach?",
    a: "Usually 15–45 minutes depending on your area within 6 km of our Shaikpet shop. We share technician name and ID details immediately for MyGate / NoBrokerHood approval.",
  },
  {
    q: "When do I pay?",
    a: "Only after the repair is done and you test touch, display, camera, and charging yourself. Pay by UPI, cash, or card — zero advance, exact price confirmed before we start.",
  },
];

export function maskPhoneNumber(digits: string): string {
  const clean = digits.replace(/\D/g, "");
  if (clean.length !== 10) return "98•••••000";
  return `${clean.slice(0, 2)}•••••${clean.slice(-3)}`;
}

export function getShopOpenStatus(now: Date = new Date()): {
  isOpen: boolean;
  label: string;
} {
  // IST (UTC+5:30)
  const istMs = now.getTime() + 330 * 60_000;
  const hour = new Date(istMs).getUTCHours();
  const isOpen = hour >= 10 || hour < 1;
  return isOpen
    ? { isOpen: true, label: "Open now · till 1 AM" }
    : { isOpen: false, label: "Opens 10 AM · Book now" };
}
