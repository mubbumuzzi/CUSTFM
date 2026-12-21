"use client";

import React, { useState, useRef, useEffect } from "react";
import { Sparkles, X, Send, ArrowRight, MessageSquare } from "lucide-react";
import { SERVICES_DATA } from "@/data/servicesData";
import { BUSINESS_INFO } from "@/lib/businessInfo";

interface ChatMessage {
  id: string;
  sender: "bot" | "user";
  text: string;
  actionSlug?: string;
  actionLabel?: string;
  showWhatsApp?: boolean;
}

const QUICK_REPLIES = [
  "Cracked Screen",
  "Battery Issue",
  "Charging Port",
  "6 km Areas & Timings",
  "₹0 Visit & Warranty",
];

function buildAssistantReply(query: string): Omit<ChatMessage, "id" | "sender"> {
  const q = query.toLowerCase();

  if (q.includes("screen") || q.includes("display") || q.includes("glass") || q.includes("crack") || q.includes("touch")) {
    const srv = SERVICES_DATA.find((s) => s.slug === "display-replacement");
    return {
      text: `We replace cracked OLED/LCD screens at your doorstep in ${srv?.turnaround || "30 mins"} with ${srv?.warranty || "up to 6 months warranty"}. Choose OEM Service Pack or Premium Grade—zero passcode required.`,
      actionSlug: "display-replacement",
      actionLabel: "Select Display Replacement",
    };
  }

  if (q.includes("battery") || q.includes("drain") || q.includes("heat") || q.includes("backup")) {
    const srv = SERVICES_DATA.find((s) => s.slug === "battery-replacement");
    return {
      text: `Certified high-capacity battery swaps take ${srv?.turnaround || "20 mins"} at your doorstep and include ${srv?.warranty || "up to 8 months warranty"}.`,
      actionSlug: "battery-replacement",
      actionLabel: "Select Battery Replacement",
    };
  }

  if (q.includes("charg") || q.includes("port") || q.includes("usb") || q.includes("cable") || q.includes("slow")) {
    const srv = SERVICES_DATA.find((s) => s.slug === "charging-port-repair");
    return {
      text: `Loose pin, slow charging, or moisture alerts are fixed in ${srv?.turnaround || "25 mins"} with ${srv?.warranty || "3 months warranty"}.`,
      actionSlug: "charging-port-repair",
      actionLabel: "Select Charging Port Repair",
    };
  }

  if (q.includes("water") || q.includes("liquid") || q.includes("rain") || q.includes("wet")) {
    return {
      text: `For water damage, turn off your phone immediately (do not charge it). We do ultrasonic cleaning & board diagnostics with free 6 km pickup & drop.`,
      actionSlug: "water-damage-diagnosis",
      actionLabel: "Select Water Damage Diagnosis",
    };
  }

  if (q.includes("software") || q.includes("boot") || q.includes("hang") || q.includes("unlock") || q.includes("logo")) {
    return {
      text: `Stuck on logo, boot loop, or firmware errors? Our technicians resolve software issues in ~30 mins with data safety priority.`,
      actionSlug: "software-repair",
      actionLabel: "Select Software Repair",
    };
  }

  if (q.includes("mic") || q.includes("speaker") || q.includes("camera") || q.includes("board") || q.includes("ic")) {
    return {
      text: `We handle speaker, mic, camera module, and motherboard IC repairs in 30–45 mins with up to 3 months warranty.`,
      actionSlug: "hardware-repair",
      actionLabel: "Select Hardware & Board Repair",
    };
  }

  if (q.includes("gate") || q.includes("mygate") || q.includes("nobroker") || q.includes("society") || q.includes("apartment") || q.includes("lanco") || q.includes("alkapur")) {
    return {
      text: `For gated communities like Lanco Hills, Alkapur Township, or MyGate/NoBrokerHood societies, we share our technician's name & phone immediately after booking for instant gate approval.`,
      showWhatsApp: true,
    };
  }

  if (q.includes("data") || q.includes("privacy") || q.includes("passcode") || q.includes("password") || q.includes("photo") || q.includes("lock")) {
    return {
      text: `Zero Passcode Policy: We never ask for your phone lock/passcode for hardware repairs (screen, battery, charging port), and your photos/data stay 100% untouched right in front of you.`,
      showWhatsApp: true,
    };
  }

  if (q.includes("original") || q.includes("oem") || q.includes("genuine") || q.includes("quality") || q.includes("duplicate") || q.includes("grade")) {
    return {
      text: `We offer transparent upfront quotes for both OEM Service Pack (original-grade) and Premium Grade compatible parts—each with a clear warranty printed on your bill.`,
      showWhatsApp: true,
    };
  }

  if (q.includes("address") || q.includes("where") || q.includes("shop") || q.includes("store") || q.includes("walk") || q.includes("map") || q.includes("puppalaguda") || q.includes("location")) {
    return {
      text: `Our store is at ${BUSINESS_INFO.address.formatted}. Open daily ${BUSINESS_INFO.hoursDisplay} for walk-in 30–60 min repairs or 6 km doorstep pickup!`,
      showWhatsApp: true,
    };
  }

  if (q.includes("pay") || q.includes("upi") || q.includes("cash") || q.includes("card") || q.includes("gpay") || q.includes("advance")) {
    return {
      text: `₹0 advance required! You inspect your repaired phone first and pay via UPI (GPay/PhonePe), Cash, or Card only after you're 100% satisfied.`,
      showWhatsApp: true,
    };
  }

  if (q.includes("track") || q.includes("status") || q.includes("order") || q.includes("cancel") || q.includes("reschedule")) {
    return {
      text: `You can track or reschedule your booking anytime on our Track Booking page, or call/WhatsApp our dispatch desk at ${BUSINESS_INFO.phoneDisplay}.`,
      showWhatsApp: true,
    };
  }

  if (q.includes("accessor") || q.includes("tempered") || q.includes("cover") || q.includes("case") || q.includes("earphone") || q.includes("adapter")) {
    return {
      text: `Yes! We stock edge-to-edge tempered glass, original fast chargers/cables, and protective cases—we can bring them along with your doorstep repair visit.`,
      showWhatsApp: true,
    };
  }

  if (q.includes("iphone") || q.includes("apple") || q.includes("samsung") || q.includes("oneplus") || q.includes("pixel") || q.includes("vivo") || q.includes("iqoo") || q.includes("xiaomi") || q.includes("redmi") || q.includes("poco") || q.includes("realme") || q.includes("oppo") || q.includes("brand")) {
    return {
      text: `We repair all major brands including iPhone, Samsung, OnePlus, Google Pixel, Vivo, iQOO, Xiaomi/Redmi/POCO, Realme, Oppo & Motorola. Tap any issue in the 3×2 grid and enter your model (optional) to book!`,
      showWhatsApp: true,
    };
  }

  if (q.includes("area") || q.includes("km") || q.includes("timing") || q.includes("time") || q.includes("open") || q.includes("manikonda") || q.includes("gachibowli") || q.includes("shaikpet") || q.includes("tolichowki") || q.includes("narsingi") || q.includes("kokapet")) {
    return {
      text: `We cover a 6 km radius around Shaikpet Main Road / Manikonda (including Alkapur, Lanco Hills, Tolichowki, Narsingi, Kokapet & Gachibowli). Open daily ${BUSINESS_INFO.hoursDisplay} for late-night repairs!`,
      showWhatsApp: true,
    };
  }

  if (q.includes("visit") || q.includes("price") || q.includes("cost") || q.includes("quote") || q.includes("warranty") || q.includes("passcode")) {
    return {
      text: `Your first doorstep inspection is ₹0! Our technician checks the device in front of you (zero passcode needed), gives an upfront OEM vs. Premium quote, and you pay only after the repair.`,
      showWhatsApp: true,
    };
  }

  return {
    text: `I can help with screen, battery, charging, software, or water damage repairs—plus 6 km doorstep pickup & late-night timings (10 AM – 1 AM). Tap a quick option below or chat with our technician on WhatsApp!`,
    showWhatsApp: true,
  };
}

export default function FloatingAIAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Hi! I'm the Famous Mobiles AI Assistant. Ask me about screen/battery repair, 6 km doorstep pickup, or late-night timings.",
    },
  ]);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen]);

  const sendMessage = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: trimmed,
    };

    const replyData = buildAssistantReply(trimmed);
    const botMsg: ChatMessage = {
      id: `b-${Date.now() + 1}`,
      sender: "bot",
      ...replyData,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInputVal("");
  };

  const handleSelectService = (slug: string) => {
    setIsOpen(false);
    if (typeof window !== "undefined") {
      window.dispatchEvent(new CustomEvent("fm_select_category", { detail: slug }));
      document.getElementById("services-section")?.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <>
      {/* Floating AI Assistant Trigger (Stacked above WhatsApp on Bottom-Right) */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? "Close AI Repair Assistant" : "Open AI Repair Assistant"}
        title="AI Repair Assistant"
        className="fixed bottom-[calc(136px+env(safe-area-inset-bottom))] right-3.5 md:bottom-[84px] md:right-6 z-40 w-12 h-12 sm:w-auto sm:px-3.5 rounded-full bg-[#0F172A] hover:bg-slate-800 active:scale-95 text-white shadow-xl shadow-slate-950/30 border-2 border-[#F97316] flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <span className="relative flex h-5 w-5 items-center justify-center">
          <Sparkles className="w-4 h-4 text-[#F97316]" />
        </span>
        <span className="hidden sm:inline text-xs font-bold tracking-tight">AI Help</span>
      </button>

      {/* Interactive Chat Popover */}
      {isOpen && (
        <div className="fixed bottom-[calc(76px+env(safe-area-inset-bottom))] left-3 right-3 md:left-auto md:right-6 md:bottom-[142px] z-50 md:w-[360px] max-h-[calc(100dvh-190px)] rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col">
          {/* Header */}
          <div className="bg-[#0F172A] px-4 py-3 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#F97316]/20 border border-[#F97316] flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-[#F97316]" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight">Famous AI Assistant</h3>
                <p className="text-[11px] text-slate-300">Instant quotes &amp; repair help</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI chat"
              className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="p-3.5 space-y-3 flex-1 min-h-0 max-h-72 overflow-y-auto bg-slate-50/70"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.sender === "user" ? "items-end" : "items-start"
                }`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                    msg.sender === "user"
                      ? "bg-[#F97316] text-white rounded-br-sm font-medium"
                      : "bg-white text-slate-800 border border-slate-200 rounded-bl-sm shadow-sm"
                  }`}
                >
                  {msg.text}
                </div>

                {msg.actionSlug && msg.actionLabel && (
                  <button
                    type="button"
                    onClick={() => handleSelectService(msg.actionSlug!)}
                    className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-[#0F172A] hover:bg-slate-800 text-white px-3 py-1.5 text-[11px] font-bold transition cursor-pointer"
                  >
                    <span>{msg.actionLabel}</span>
                    <ArrowRight className="w-3 h-3 text-[#F97316]" />
                  </button>
                )}

                {msg.showWhatsApp && (
                  <a
                    href={`${BUSINESS_INFO.whatsappBase}?text=${encodeURIComponent(
                      "Hi Famous Mobiles, I need a doorstep repair quote."
                    )}`}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 rounded-lg bg-[#25D366] hover:bg-[#1EBE5D] text-white px-3 py-1.5 text-[11px] font-bold transition"
                  >
                    <MessageSquare className="w-3 h-3" />
                    <span>Chat on WhatsApp</span>
                  </a>
                )}
              </div>
            ))}
          </div>

          {/* Quick-Reply Chips */}
          <div className="px-3 py-2 bg-white border-t border-slate-100 flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => sendMessage(chip)}
                className="shrink-0 rounded-full border border-slate-200 bg-slate-50 hover:border-[#F97316] hover:bg-orange-50 px-2.5 py-1 text-[11px] font-semibold text-slate-700 transition cursor-pointer"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(inputVal);
            }}
            className="p-2.5 bg-white border-t border-slate-200 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask about screen, battery, timings..."
              className="flex-1 h-9 px-3 rounded-xl border border-slate-200 bg-slate-50 text-base sm:text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-[#F97316]"
            />
            <button
              type="submit"
              aria-label="Send message"
              className="h-9 w-9 rounded-xl bg-[#F97316] hover:bg-orange-600 text-white flex items-center justify-center transition cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
