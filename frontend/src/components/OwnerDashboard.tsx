"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Bell,
  BellOff,
  Check,
  Lock,
  LogOut,
  MessageCircle,
  Phone,
  RefreshCw,
  Trash2,
} from "lucide-react";
import {
  deletePosBooking,
  fetchPosBookings,
  updatePosBooking,
  verifyHandshakePin,
  type PosBookingRecord,
} from "@/lib/api";
import {
  STAGES,
  TECHNICIANS,
  mapBackendStatusToStage,
  nextBackendStatusFromStage,
} from "@/data/doorstepFlowData";

const SESSION_KEY_NAME = "fm_owner_pos_key";
const POLL_INTERVAL_MS = 15_000;

function playNotificationChime() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as Window & { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1174, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore autoplay errors gracefully
  }
}

export default function OwnerDashboard() {
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [keyInput, setKeyInput] = useState("");
  const [authError, setAuthError] = useState("");
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [bookings, setBookings] = useState<PosBookingRecord[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastError, setLastError] = useState<string | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);

  const [quoteDrafts, setQuoteDrafts] = useState<Record<string, string>>({});
  const [pinDrafts, setPinDrafts] = useState<Record<string, string>>({});
  const [alertsEnabled, setAlertsEnabled] = useState(false);
  const [newAlertCount, setNewAlertCount] = useState(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const seenIdsRef = useRef<Set<string> | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMsg(null), 3200);
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.sessionStorage.getItem(SESSION_KEY_NAME);
    if (typeof Notification !== "undefined" && Notification.permission === "granted") {
      setAlertsEnabled(true);
    }
    if (saved) {
      setApiKey(saved);
    }
    setIsCheckingAuth(false);
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const loadBookings = useCallback(
    async (activeKey: string, silent = false) => {
      if (!silent) setIsRefreshing(true);
      setLastError(null);
      try {
        const data = await fetchPosBookings(activeKey);
        const sorted = [...data].sort((a, b) => {
          const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
          const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
          return tB - tA;
        });

        // Detect newly arrived bookings and notify the Famous Mobiles owner app
        if (seenIdsRef.current === null) {
          seenIdsRef.current = new Set(sorted.map((b) => b.bookingId));
        } else {
          const fresh = sorted.filter((b) => !seenIdsRef.current?.has(b.bookingId));
          if (fresh.length > 0) {
            fresh.forEach((b) => seenIdsRef.current?.add(b.bookingId));
            setNewAlertCount((prev) => prev + fresh.length);
            const latest = fresh[0];
            showToast(
              `New booking: ${latest.bookingId} · ${latest.brandModel || "Phone"} · ${latest.repairCategory || "Repair"}`
            );
            playNotificationChime();
            if (
              typeof Notification !== "undefined" &&
              Notification.permission === "granted"
            ) {
              new Notification(`New Booking: ${latest.bookingId}`, {
                body: `${latest.customerName || "Customer"} (${latest.mobileNumber}) — ${latest.brandModel || "Phone"} · ${latest.repairCategory || "Repair"}`,
              });
            }
          }
        }

        setBookings(sorted);
        setLastSyncedAt(
          new Date().toLocaleTimeString("en-IN", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        );
      } catch (err) {
        if (err instanceof Error && err.message === "UNAUTHORIZED") {
          window.sessionStorage.removeItem(SESSION_KEY_NAME);
          setApiKey(null);
          setAuthError("Invalid POS API key. Please sign in again.");
        } else {
          setLastError(
            "Unable to reach the Famous Mobiles backend (/api/public/bookings). Check that the Spring Boot server is running."
          );
        }
      } finally {
        if (!silent) setIsRefreshing(false);
      }
    },
    [showToast]
  );

  // Initial load + 15s polling when authenticated
  useEffect(() => {
    if (!apiKey) return;
    seenIdsRef.current = null;
    loadBookings(apiKey);
    const id = window.setInterval(() => {
      loadBookings(apiKey, true);
    }, POLL_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [apiKey, loadBookings]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = keyInput.trim();
    if (!trimmed) {
      setAuthError("Enter your POS API key.");
      return;
    }
    setAuthError("");
    setIsRefreshing(true);
    try {
      await fetchPosBookings(trimmed);
      window.sessionStorage.setItem(SESSION_KEY_NAME, trimmed);
      setApiKey(trimmed);
      setKeyInput("");
    } catch (err) {
      if (err instanceof Error && err.message === "UNAUTHORIZED") {
        setAuthError("Incorrect POS API key.");
      } else {
        setAuthError(
          "Could not connect to backend API. Ensure Spring Boot is running on port 8081 (or /api proxy)."
        );
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem(SESSION_KEY_NAME);
    setApiKey(null);
    setBookings([]);
    seenIdsRef.current = null;
    setNewAlertCount(0);
  };

  const handleEnableAlerts = async () => {
    if (typeof Notification === "undefined") {
      showToast("Browser notifications are not supported on this device.");
      return;
    }
    if (Notification.permission === "granted") {
      setAlertsEnabled((prev) => !prev);
      showToast("Audio & visual alerts toggled.");
      return;
    }
    const perm = await Notification.requestPermission();
    if (perm === "granted") {
      setAlertsEnabled(true);
      playNotificationChime();
      showToast("Notifications enabled for new Famous Mobiles bookings!");
    } else {
      showToast("Notification permission blocked in browser settings.");
    }
  };

  const handleAdvance = async (job: PosBookingRecord) => {
    if (!apiKey) return;
    const currentStage = mapBackendStatusToStage(job.status);
    if (currentStage >= 4) return;
    const nextStatus = nextBackendStatusFromStage(currentStage);
    try {
      const updated = await updatePosBooking(apiKey, job.bookingId, {
        status: nextStatus,
      });
      setBookings((prev) =>
        prev.map((b) => (b.bookingId === job.bookingId ? updated : b))
      );
      showToast(`${job.bookingId} updated`);
    } catch {
      showToast(`Failed to update ${job.bookingId}`);
    }
  };

  const handleAssignTech = async (job: PosBookingRecord, techName: string) => {
    if (!apiKey) return;
    try {
      const updated = await updatePosBooking(apiKey, job.bookingId, {
        technicianName: techName,
      });
      setBookings((prev) =>
        prev.map((b) => (b.bookingId === job.bookingId ? updated : b))
      );
      showToast(`${job.bookingId} assigned to ${techName}`);
    } catch {
      showToast(`Failed to assign technician`);
    }
  };

  const handleSaveQuote = async (job: PosBookingRecord) => {
    if (!apiKey) return;
    const raw = (quoteDrafts[job.bookingId] ?? "").replace(/[^\d.]/g, "");
    const amount = Number(raw);
    if (!raw || Number.isNaN(amount) || amount < 0) {
      showToast("Enter a valid quote amount.");
      return;
    }
    try {
      const updated = await updatePosBooking(apiKey, job.bookingId, {
        quoteAmount: amount,
      });
      setBookings((prev) =>
        prev.map((b) => (b.bookingId === job.bookingId ? updated : b))
      );
      setQuoteDrafts((prev) => ({ ...prev, [job.bookingId]: "" }));
      showToast(`Quote saved for ${job.bookingId}`);
    } catch {
      showToast("Failed to save quote amount.");
    }
  };

  const handleVerifyPin = async (job: PosBookingRecord) => {
    const pin = (pinDrafts[job.bookingId] ?? "").replace(/\D/g, "").slice(0, 4);
    if (pin.length !== 4) {
      showToast("Enter the customer's 4-digit completion PIN.");
      return;
    }
    const res = await verifyHandshakePin(job.bookingId, pin);
    if (res.ok) {
      setBookings((prev) =>
        prev.map((b) =>
          b.bookingId === job.bookingId
            ? { ...b, status: "COMPLETED_AND_CLOSED" }
            : b
        )
      );
      setPinDrafts((prev) => ({ ...prev, [job.bookingId]: "" }));
      showToast(`${job.bookingId} verified & marked Completed!`);
    } else {
      showToast(res.message || "Invalid 4-digit PIN.");
    }
  };

  const handleDelete = async (bookingId: string) => {
    if (!apiKey) return;
    if (!window.confirm(`Delete booking ${bookingId}? This cannot be undone.`)) {
      return;
    }
    try {
      await deletePosBooking(apiKey, bookingId);
      setBookings((prev) => prev.filter((b) => b.bookingId !== bookingId));
      showToast(`${bookingId} deleted`);
    } catch {
      showToast(`Failed to delete ${bookingId}`);
    }
  };

  const stats = useMemo(() => {
    const active = bookings.filter((b) => b.status !== "COMPLETED_AND_CLOSED" && b.status !== "CANCELLED").length;
    const completed = bookings.filter((b) => b.status === "COMPLETED_AND_CLOSED").length;
    const revenue = bookings.reduce(
      (sum, b) => sum + (typeof b.quoteAmount === "number" ? b.quoteAmount : 0),
      0
    );
    return { total: bookings.length, active, completed, revenue };
  }, [bookings]);

  const areaDemand = useMemo(() => {
    const map = new Map<string, number>();
    bookings.forEach((b) => {
      const area = (b.address || b.landmark || "Unspecified").split(",")[0].trim();
      map.set(area, (map.get(area) ?? 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [bookings]);

  const maxArea = Math.max(1, ...areaDemand.map(([, c]) => c));

  if (isCheckingAuth) {
    return (
      <div className="min-h-screen fm-bg flex items-center justify-center p-6">
        <p className="text-sm fm-muted font-semibold">Loading owner portal…</p>
      </div>
    );
  }

  // SIGN-IN GATE (POS API KEY)
  if (!apiKey) {
    return (
      <div className="min-h-screen fm-bg flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md rounded-[20px] border fm-surface p-6 sm:p-8 space-y-6">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#0b1220] border border-[#243349] flex items-center justify-center shrink-0">
              <span className="font-extrabold text-sm tracking-tight text-[#f59e0b]">
                FM
              </span>
            </div>
            <div>
              <h1 className="text-xl font-extrabold leading-tight">
                Owner Dashboard
              </h1>
              <p className="text-xs fm-muted">
                Famous Mobiles · Live Bookings &amp; Alerts
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-bold flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#f97316]" aria-hidden="true" />
                POS API Key
              </span>
              <input
                type="password"
                value={keyInput}
                onChange={(e) => {
                  setKeyInput(e.target.value);
                  if (authError) setAuthError("");
                }}
                placeholder="Enter shop POS API key"
                autoComplete="current-password"
                className="w-full min-h-[50px] rounded-[12px] border fm-border fm-surface-2 px-4 text-[16px] font-semibold"
              />
            </label>

            {authError && (
              <p className="text-xs font-bold text-[#ef4444]">{authError}</p>
            )}

            <button
              type="submit"
              disabled={isRefreshing}
              className="w-full min-h-[52px] rounded-[14px] bg-[#f97316] hover:bg-[#ea580c] text-white text-sm font-extrabold transition cursor-pointer disabled:opacity-60"
            >
              {isRefreshing ? "Connecting…" : "Sign in to live dashboard"}
            </button>
          </form>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-sm font-bold fm-muted hover:text-[#f97316]"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to customer site</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen fm-bg pb-16">
      <header className="sticky top-0 z-40 border-b fm-border bg-[var(--fm-surface)]/95 backdrop-blur-md">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0b1220] border border-[#243349] flex items-center justify-center shrink-0">
              <span className="font-extrabold text-sm tracking-tight text-[#f59e0b]">
                FM
              </span>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-extrabold leading-tight truncate">
                Owner Dashboard · Live
                {newAlertCount > 0 && (
                  <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[11px] bg-[#f97316] text-white">
                    {newAlertCount} new
                  </span>
                )}
              </p>
              <p className="text-xs fm-muted leading-tight truncate">
                {lastSyncedAt
                  ? `Synced at ${lastSyncedAt} · auto-checks every 15s`
                  : "Connecting to backend…"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleEnableAlerts}
              className={`min-h-[44px] px-3 rounded-[12px] border text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer transition ${
                alertsEnabled
                  ? "bg-[#15803d]/15 text-[#1faa55] border-[#15803d]/40"
                  : "fm-border fm-surface-2 fm-muted hover:border-[#f97316]"
              }`}
              title="Enable browser notifications for new bookings"
            >
              {alertsEnabled ? (
                <Bell className="w-4 h-4" />
              ) : (
                <BellOff className="w-4 h-4" />
              )}
              <span className="hidden sm:inline">
                {alertsEnabled ? "Alerts ON" : "Enable alerts"}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setNewAlertCount(0);
                loadBookings(apiKey);
              }}
              className="min-h-[44px] px-3 rounded-[12px] border fm-border fm-surface-2 text-xs font-bold inline-flex items-center gap-1.5 hover:border-[#f97316] cursor-pointer"
              aria-label="Refresh bookings"
            >
              <RefreshCw
                className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`}
              />
              <span className="hidden sm:inline">Refresh</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="min-h-[44px] px-3 rounded-[12px] border fm-border fm-surface-2 text-xs font-bold inline-flex items-center gap-1.5 hover:border-[#ef4444] hover:text-[#ef4444] cursor-pointer"
              aria-label="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-[1120px] mx-auto px-4 sm:px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Live Bookings
            </h1>
            <p className="text-sm fm-muted">
              Real customer enquiries stored in your Famous Mobiles database — no
              sample data.
            </p>
          </div>
          <Link
            href="/"
            className="min-h-[44px] px-4 rounded-[12px] border fm-border fm-surface-flat text-sm font-bold inline-flex items-center gap-2 hover:border-[#f97316]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Customer site</span>
          </Link>
        </div>

        {lastError && (
          <div className="rounded-[14px] border border-[#ef4444]/40 bg-[#ef4444]/10 p-4 text-sm font-semibold text-[#ef4444]">
            {lastError}
          </div>
        )}

        {/* 4 Live KPI Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-[20px] border fm-surface p-5">
            <p className="text-xs font-semibold fm-muted">Total bookings</p>
            <p className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
              {stats.total}
            </p>
          </div>
          <div className="rounded-[20px] border fm-surface p-5">
            <p className="text-xs font-semibold fm-muted">Active jobs</p>
            <p className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums text-[#f97316]">
              {stats.active}
            </p>
          </div>
          <div className="rounded-[20px] border fm-surface p-5">
            <p className="text-xs font-semibold fm-muted">Completed</p>
            <p className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums text-[#1faa55]">
              {stats.completed}
            </p>
          </div>
          <div className="rounded-[20px] border fm-surface p-5">
            <p className="text-xs font-semibold fm-muted">Quoted revenue</p>
            <p className="text-2xl sm:text-3xl font-extrabold mt-1 tabular-nums">
              ₹{stats.revenue.toLocaleString("en-IN")}
            </p>
          </div>
        </div>

        {/* Real Jobs List */}
        <section className="rounded-[20px] border fm-surface p-5 sm:p-6 space-y-4">
          <h2 className="text-lg font-extrabold">Customer enquiries</h2>

          {bookings.length === 0 ? (
            <div className="py-12 text-center space-y-2">
              <p className="text-base font-extrabold">No bookings yet</p>
              <p className="text-sm fm-muted max-w-md mx-auto">
                New customer enquiries submitted on famousmobiles.com will appear
                here automatically and trigger an alert when notifications are
                enabled.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-[var(--fm-border)]">
              {bookings.map((job) => {
                const stageIdx = mapBackendStatusToStage(job.status);
                const stageLabel = STAGES[stageIdx]?.shortLabel ?? job.status;
                const isDone = job.status === "COMPLETED_AND_CLOSED";

                return (
                  <div
                    key={job.bookingId}
                    className="py-5 first:pt-0 last:pb-0 space-y-3"
                  >
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <p className="text-sm sm:text-base font-extrabold">
                          {job.bookingId} · {job.customerName || "Customer"} —{" "}
                          {job.brandModel || "Phone"} ·{" "}
                          {job.repairCategory || "Repair"}
                        </p>
                        <p className="text-xs sm:text-sm fm-muted">
                          {job.address || job.landmark || "Manikonda"} ·{" "}
                          {job.preferredTime || "ASAP"} · {job.mobileNumber}
                        </p>
                        {job.issueDescription && (
                          <p className="text-xs fm-muted">
                            Note: {job.issueDescription}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <span
                          className={`text-xs font-bold px-3 py-1.5 rounded-full border ${
                            isDone
                              ? "bg-[#15803d]/15 text-[#1faa55] border-[#15803d]/40"
                              : "bg-[#f97316]/10 text-[#f97316] border-[#f97316]/30"
                          }`}
                        >
                          {stageLabel}
                        </span>

                        <a
                          href={`tel:+91${job.mobileNumber.replace(/\D/g, "").slice(-10)}`}
                          className="min-h-[40px] px-3 rounded-[10px] border fm-border fm-surface-2 text-xs font-bold inline-flex items-center gap-1.5 hover:border-[#f97316]"
                        >
                          <Phone className="w-3.5 h-3.5" />
                          Call
                        </a>

                        <a
                          href={`https://wa.me/91${job.mobileNumber.replace(/\D/g, "").slice(-10)}?text=${encodeURIComponent(
                            [
                              `Hi ${job.customerName || "there"}, update on your Famous Mobiles booking ${job.bookingId}:`,
                              `Status: ${stageLabel}`,
                              job.technicianName ? `Technician: ${job.technicianName}` : null,
                              typeof job.quoteAmount === "number"
                                ? `Confirmed Quote: ₹${job.quoteAmount.toLocaleString("en-IN")}`
                                : null,
                              `Track live: https://famousmobiles.com/#track-section`,
                            ]
                              .filter(Boolean)
                              .join("\n")
                          )}`}
                          target="_blank"
                          rel="noreferrer"
                          className="min-h-[40px] px-3 rounded-[10px] bg-[#15803d] hover:bg-[#1faa55] text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          Send update
                        </a>

                        <button
                          type="button"
                          disabled={isDone}
                          onClick={() => handleAdvance(job)}
                          className={`min-h-[40px] px-3.5 rounded-[10px] text-xs font-bold transition ${
                            isDone
                              ? "opacity-40 cursor-not-allowed bg-[var(--fm-border)] fm-muted"
                              : "bg-[#f97316] hover:bg-[#ea580c] text-white cursor-pointer"
                          }`}
                        >
                          {isDone ? (
                            <span className="inline-flex items-center gap-1">
                              <Check className="w-3.5 h-3.5" /> Done
                            </span>
                          ) : (
                            "Advance →"
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDelete(job.bookingId)}
                          className="min-h-[40px] px-2.5 rounded-[10px] border fm-border fm-muted hover:text-[#ef4444] hover:border-[#ef4444] cursor-pointer"
                          aria-label={`Delete ${job.bookingId}`}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Inline Controls: Assign Tech & Quote Amount */}
                    <div className="flex flex-wrap items-center gap-3 text-xs">
                      <label className="inline-flex items-center gap-2">
                        <span className="fm-muted font-semibold">Tech:</span>
                        <select
                          value={job.technicianName || ""}
                          onChange={(e) => {
                            if (e.target.value) handleAssignTech(job, e.target.value);
                          }}
                          className="min-h-[38px] rounded-[10px] border fm-border fm-surface-2 px-2.5 font-semibold"
                        >
                          <option value="">Assign technician</option>
                          {TECHNICIANS.map((t) => (
                            <option key={t.id} value={t.name}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                      </label>

                      <div className="inline-flex items-center gap-1.5">
                        <span className="fm-muted font-semibold">Quote:</span>
                        <span className="font-bold tabular-nums">
                          {typeof job.quoteAmount === "number"
                            ? `₹${job.quoteAmount.toLocaleString("en-IN")}`
                            : "To confirm"}
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          placeholder="₹ amount"
                          value={quoteDrafts[job.bookingId] ?? ""}
                          onChange={(e) =>
                            setQuoteDrafts((prev) => ({
                              ...prev,
                              [job.bookingId]: e.target.value,
                            }))
                          }
                          className="w-24 min-h-[38px] rounded-[10px] border fm-border fm-surface-2 px-2.5 font-semibold"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveQuote(job)}
                          className="min-h-[38px] px-3 rounded-[10px] border fm-border fm-surface-2 font-bold hover:border-[#f97316] cursor-pointer"
                        >
                          Save
                        </button>
                      </div>

                      {!isDone && (
                        <div className="inline-flex items-center gap-1.5">
                          <span className="fm-muted font-semibold">Close PIN:</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            maxLength={4}
                            placeholder="4-digit"
                            value={pinDrafts[job.bookingId] ?? ""}
                            onChange={(e) =>
                              setPinDrafts((prev) => ({
                                ...prev,
                                [job.bookingId]: e.target.value.replace(/\D/g, "").slice(0, 4),
                              }))
                            }
                            className="w-20 min-h-[38px] rounded-[10px] border fm-border fm-surface-2 px-2.5 font-semibold tracking-widest"
                          />
                          <button
                            type="button"
                            onClick={() => handleVerifyPin(job)}
                            className="min-h-[38px] px-3 rounded-[10px] bg-[#15803d] hover:bg-[#1faa55] text-white font-bold cursor-pointer"
                          >
                            Verify &amp; Close
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Live Demand by Area (shown only when real bookings exist) */}
        {areaDemand.length > 0 && (
          <section className="rounded-[20px] border fm-surface p-5 sm:p-6 space-y-4">
            <h2 className="text-lg font-extrabold">Demand by area</h2>
            <div className="space-y-3">
              {areaDemand.map(([area, count]) => (
                <div key={area} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <span className="font-semibold">{area}</span>
                    <span className="fm-muted tabular-nums">
                      {count} {count === 1 ? "job" : "jobs"}
                    </span>
                  </div>
                  <div className="h-2.5 w-full rounded-full bg-[var(--fm-border)] overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#f97316]"
                      style={{ width: `${Math.round((count / maxArea) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {toastMsg && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-[#0b1220] text-white border border-[#243349] px-5 py-3 rounded-full text-sm font-bold shadow-lg"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
