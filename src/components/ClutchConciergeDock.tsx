"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Sparkles,
  X,
  Send,
  Calendar,
  CheckCircle2,
  ShieldCheck,
  ArrowRight,
  Loader2,
  MessageSquare,
} from "lucide-react";

export interface ConciergeServiceOption {
  name: string;
  price?: string;
  duration?: string;
}

export interface ClutchConciergeDockProps {
  brandSlug: string;
  brandName: string;
  tagline?: string;
  accent?: string;
  theme?: "dark" | "light";
  services?: ConciergeServiceOption[];
  quickPrompts?: string[];
  ctaLabel?: string;
  apiUrl?: string;
  externalOpen?: boolean;
  onExternalOpenChange?: (open: boolean) => void;
  hideFloatingButton?: boolean;
  onPrefillBooking?: (serviceName: string) => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  suggestedService?: string;
  shouldOfferBooking?: boolean;
}

export function ClutchConciergeDock({
  brandSlug,
  brandName,
  tagline = "Clutch Concierge · Instant AI & Booking",
  accent = "#38bdf8",
  theme = "dark",
  services = [],
  quickPrompts,
  ctaLabel = "Start Demo Booking",
  apiUrl = "/api/concierge",
  externalOpen,
  onExternalOpenChange,
  hideFloatingButton = false,
  onPrefillBooking,
}: ClutchConciergeDockProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = externalOpen !== undefined ? externalOpen : internalOpen;
  const setOpen = (next: boolean) => {
    setInternalOpen(next);
    onExternalOpenChange?.(next);
  };

  const [tab, setTab] = useState<"chat" | "book">("chat");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId] = useState(() =>
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : "cs-" + Math.random().toString(36).slice(2)
  );

  const defaultPrompts = useMemo(
    () =>
      quickPrompts && quickPrompts.length > 0
        ? quickPrompts
        : [
            "What packages and pricing do you offer?",
            "Which option do you recommend most?",
            "Help me start a quick demo booking",
          ],
    [quickPrompts]
  );

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      content: `Welcome to ${brandName}. Ask me anything about services, pricing, or availability — or tap Quick Booking to reserve in seconds.`,
    },
  ]);

  const serviceOptions = useMemo(
    () =>
      services.length > 0
        ? services
        : [{ name: "Flagship Package", price: "Custom" }, { name: "Private Consultation", price: "Complimentary" }],
    [services]
  );

  const [booking, setBooking] = useState({
    service: serviceOptions[0]?.name || "Flagship Package",
    date: "2026-12-30",
    time: "11:00 AM",
    name: "",
    email: "",
    notes: "",
  });
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, open]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const userMsg: ChatMessage = {
      id: "u-" + Date.now(),
      role: "user",
      content: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);
    try {
      const history = messages
        .filter((m) => m.id !== "welcome")
        .slice(-6)
        .map((m) => ({ role: m.role, content: m.content }));
      const res = await fetch(apiUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          brandSlug,
          message: trimmed,
          history,
          sessionId,
        }),
      });
      const data = await res.json().catch(() => ({}));
      const reply =
        data?.reply ||
        data?.error ||
        "I can help with services, pricing, or a quick demo reservation. What would you like to know?";
      setMessages((prev) => [
        ...prev,
        {
          id: "a-" + Date.now(),
          role: "assistant",
          content: reply,
          suggestedService: data?.suggestedService,
          shouldOfferBooking: Boolean(data?.shouldOfferBooking),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: "e-" + Date.now(),
          role: "assistant",
          content: "Connection hiccup — you can retry your question or jump straight into Quick Booking below.",
          shouldOfferBooking: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleBookFromChat = (suggested?: string) => {
    if (suggested && onPrefillBooking) {
      onPrefillBooking(suggested);
      setOpen(false);
      return;
    }
    if (suggested) {
      const match = serviceOptions.find((s) =>
        suggested.toLowerCase().includes(s.name.toLowerCase().slice(0, 12))
      );
      if (match) setBooking((b) => ({ ...b, service: match.name }));
    }
    setBookingRef(null);
    setTab("book");
  };

  const submitDemoBooking = (e: React.FormEvent) => {
    e.preventDefault();
    const code =
      "CS-" +
      brandSlug.slice(0, 3).toUpperCase().replace(/[^A-Z]/g, "X") +
      "-" +
      Math.floor(1000 + Math.random() * 9000);
    setBookingRef(code);
  };

  const isLight = theme === "light";
  const panelBg = isLight
    ? "bg-[#FCFBF8]/95 text-[#171614] border-[#171614]/15"
    : "bg-[#090d16]/95 text-white border-white/15";
  const subSurface = isLight
    ? "bg-[#F3EFE8] border-[#171614]/10 text-[#171614]"
    : "bg-white/[0.04] border-white/10 text-white";
  const muted = isLight ? "text-[#5F5B54]" : "text-white/60";

  return (
    <>
      {!hideFloatingButton && (
        <button
          type="button"
          onClick={() => setOpen(!open)}
          aria-label={open ? "Close Clutch Concierge" : `Open ${brandName} AI Concierge`}
          data-concierge-trigger={brandSlug}
          className="fixed bottom-5 right-5 z-[75] group inline-flex items-center gap-2.5 rounded-full border px-3.5 py-2.5 shadow-2xl backdrop-blur-xl transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]"
          style={{
            backgroundColor: isLight ? "rgba(252,251,248,0.94)" : "rgba(9,13,22,0.92)",
            borderColor: accent + "55",
            color: isLight ? "#171614" : "#ffffff",
            boxShadow: `0 12px 32px rgba(0,0,0,0.32), 0 0 0 1px ${accent}30`,
          }}
        >
          <span
            className="relative flex h-7 w-7 items-center justify-center rounded-full"
            style={{ backgroundColor: accent + "22", color: accent }}
          >
            <span
              className="absolute inset-0 rounded-full opacity-45 animate-ping"
              style={{ backgroundColor: accent + "33", animationDuration: "3.2s" }}
            />
            {open ? <X className="relative h-3.5 w-3.5" /> : <Sparkles className="relative h-3.5 w-3.5" />}
          </span>
          <span className="pr-1 text-left leading-tight">
            <span className="block text-[11px] font-semibold tracking-tight">Concierge AI</span>
            <span className={"block text-[9px] font-mono uppercase tracking-[0.14em] " + muted}>
              Ask · Book
            </span>
          </span>
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label={`${brandName} AI Concierge`}
          data-concierge-dialog={brandSlug}
          className={
            "fixed bottom-20 right-4 sm:right-5 z-[80] flex w-[calc(100vw-2rem)] max-w-[390px] flex-col overflow-hidden rounded-3xl border shadow-2xl backdrop-blur-2xl " +
            panelBg
          }
          style={{
            maxHeight: "min(600px, calc(100vh - 6.5rem))",
            boxShadow: `0 24px 70px rgba(0,0,0,0.48), 0 0 0 1px ${accent}28`,
          }}
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 border-b border-current/10 px-4 py-3.5">
            <div className="flex items-center gap-2.5 min-w-0">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl border"
                style={{
                  backgroundColor: accent + "1a",
                  borderColor: accent + "45",
                  color: accent,
                }}
              >
                <Sparkles className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold tracking-tight">{brandName}</div>
                <div className={"truncate font-mono text-[10px] uppercase tracking-[0.15em] " + muted}>
                  {tagline}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close concierge"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-current/10 hover:bg-current/5 transition"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Tabs */}
          <div className="grid grid-cols-2 gap-1.5 border-b border-current/10 px-3 py-2">
            <button
              type="button"
              onClick={() => setTab("chat")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition"
              style={
                tab === "chat"
                  ? { backgroundColor: accent, color: "#05070c" }
                  : { opacity: 0.72 }
              }
            >
              <MessageSquare className="h-3.5 w-3.5" />
              <span>AI Concierge</span>
            </button>
            <button
              type="button"
              onClick={() => setTab("book")}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-semibold transition"
              style={
                tab === "book"
                  ? { backgroundColor: accent, color: "#05070c" }
                  : { opacity: 0.72 }
              }
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Quick Booking</span>
            </button>
          </div>

          {tab === "chat" ? (
            <>
              <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3.5">
                {messages.map((m) => (
                  <div
                    key={m.id}
                    className={
                      "flex flex-col " + (m.role === "user" ? "items-end" : "items-start")
                    }
                  >
                    <div
                      className={
                        "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed " +
                        (m.role === "user"
                          ? "font-medium"
                          : "border " + subSurface)
                      }
                      style={
                        m.role === "user"
                          ? { backgroundColor: accent, color: "#05070c" }
                          : undefined
                      }
                    >
                      {m.content}
                    </div>
                    {m.role === "assistant" && m.shouldOfferBooking && (
                      <button
                        type="button"
                        onClick={() => handleBookFromChat(m.suggestedService)}
                        className="mt-1.5 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold transition hover:opacity-90"
                        style={{
                          borderColor: accent + "55",
                          backgroundColor: accent + "18",
                          color: accent,
                        }}
                      >
                        <Calendar className="h-3 w-3" />
                        <span>{ctaLabel}</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}

                {loading && (
                  <div className={"inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs " + subSurface}>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" style={{ color: accent }} />
                    <span className={muted}>Concierge is thinking…</span>
                  </div>
                )}

                {messages.length <= 2 && !loading && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {defaultPrompts.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => sendMessage(p)}
                        className={"rounded-full border px-2.5 py-1 text-[11px] transition hover:opacity-100 opacity-85 " + subSurface}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  sendMessage(input);
                }}
                className="flex items-center gap-2 border-t border-current/10 px-3 py-2.5"
              >
                <input
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  maxLength={500}
                  placeholder={`Ask ${brandName} Concierge…`}
                  className={
                    "flex-1 rounded-xl border px-3 py-2 text-xs outline-none " + subSurface
                  }
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl transition disabled:opacity-40"
                  style={{ backgroundColor: accent, color: "#05070c" }}
                >
                  <Send className="h-3.5 w-3.5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 overflow-y-auto px-4 py-4">
              {bookingRef ? (
                <div className="space-y-3.5 text-center py-3">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
                  <div className="text-base font-semibold">Demo Reservation Confirmed</div>
                  <div
                    className="inline-block rounded-full border px-3 py-1 font-mono text-xs font-semibold"
                    style={{ borderColor: accent + "55", color: accent }}
                  >
                    REF // {bookingRef}
                  </div>
                  <div className={"rounded-2xl border p-3.5 text-left text-xs space-y-1 " + subSurface}>
                    <div><strong>Service:</strong> {booking.service}</div>
                    <div><strong>Slot:</strong> {booking.date} · {booking.time}</div>
                    <div><strong>Guest:</strong> {booking.name}</div>
                  </div>
                  <div className="flex items-center justify-center gap-1.5 text-[11px] text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    <span>Interactive showcase demo · No real payment or charge</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setBookingRef(null)}
                    className="w-full rounded-xl border border-current/15 py-2 text-xs font-semibold hover:bg-current/5"
                  >
                    Start Another Demo Booking
                  </button>
                </div>
              ) : (
                <form onSubmit={submitDemoBooking} className="space-y-3">
                  <div>
                    <label className={"text-[11px] font-medium " + muted}>Service / Package</label>
                    <select
                      value={booking.service}
                      onChange={(e) => setBooking((b) => ({ ...b, service: e.target.value }))}
                      className={"mt-1 w-full rounded-xl border px-3 py-2 text-xs " + subSurface}
                    >
                      {serviceOptions.map((s) => (
                        <option key={s.name} value={s.name} className="bg-[#0b101b] text-white">
                          {s.name}{s.price ? ` — ${s.price}` : ""}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className={"text-[11px] font-medium " + muted}>Preferred Date</label>
                      <input
                        type="date"
                        value={booking.date}
                        onChange={(e) => setBooking((b) => ({ ...b, date: e.target.value }))}
                        className={"mt-1 w-full rounded-xl border px-2.5 py-2 text-xs " + subSurface}
                      />
                    </div>
                    <div>
                      <label className={"text-[11px] font-medium " + muted}>Time</label>
                      <select
                        value={booking.time}
                        onChange={(e) => setBooking((b) => ({ ...b, time: e.target.value }))}
                        className={"mt-1 w-full rounded-xl border px-2.5 py-2 text-xs " + subSurface}
                      >
                        {["9:00 AM", "11:00 AM", "1:30 PM", "4:00 PM", "6:30 PM"].map((t) => (
                          <option key={t} value={t} className="bg-[#0b101b] text-white">{t}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className={"text-[11px] font-medium " + muted}>Your Name</label>
                    <input
                      required
                      value={booking.name}
                      onChange={(e) => setBooking((b) => ({ ...b, name: e.target.value }))}
                      placeholder="Alex Mercer"
                      className={"mt-1 w-full rounded-xl border px-3 py-2 text-xs " + subSurface}
                    />
                  </div>
                  <div>
                    <label className={"text-[11px] font-medium " + muted}>Email (Demo Receipt)</label>
                    <input
                      required
                      type="email"
                      value={booking.email}
                      onChange={(e) => setBooking((b) => ({ ...b, email: e.target.value }))}
                      placeholder="alex@example.com"
                      className={"mt-1 w-full rounded-xl border px-3 py-2 text-xs " + subSurface}
                    />
                  </div>
                  <div className="flex items-center gap-1.5 rounded-xl border border-emerald-400/25 bg-emerald-400/10 px-3 py-2 text-[11px] text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    <span>Interactive demo · No card required, no real charges</span>
                  </div>
                  <button
                    type="submit"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition hover:opacity-95"
                    style={{ backgroundColor: accent, color: "#05070c" }}
                  >
                    <Calendar className="h-3.5 w-3.5" />
                    <span>Confirm Demo Reservation</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="flex items-center justify-between border-t border-current/10 px-4 py-2 text-[10px]">
            <span className={muted}>Clutch Concierge · Private Session</span>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <ShieldCheck className="h-3 w-3" />
              <span>Zero PII Stored</span>
            </span>
          </div>
        </div>
      )}
    </>
  );
}
