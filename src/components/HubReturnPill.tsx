"use client";
import { useEffect, useState } from "react";
import { CinematicHubLink } from "./CinematicHubLink";

export function HubReturnPill() {
  const [faded, setFaded] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    const update = () => {
      setFaded(window.scrollY > 24 || document.documentElement.scrollTop > 24 || document.body.scrollTop > 24);
    };
    update();
    window.addEventListener("scroll", update, { passive: true, capture: true });
    return () => window.removeEventListener("scroll", update, true);
  }, []);

  const hidden = faded && !focused;
  return (
    <CinematicHubLink
      arrow={false}
      data-cinematic-hub-pill="true"
      data-hub-faded={hidden ? "true" : "false"}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={{
        position: "fixed",
        left: "max(12px, env(safe-area-inset-left))",
        bottom: "max(12px, env(safe-area-inset-bottom))",
        zIndex: 35,
        display: "inline-flex",
        alignItems: "center",
        gap: 4,
        padding: "6px 10px",
        borderRadius: 999,
        border: "1px solid rgba(255,255,255,0.22)",
        backgroundColor: "rgba(20,18,22,0.72)",
        color: "#ffffff",
        fontSize: 11,
        lineHeight: "14px",
        fontWeight: 500,
        textDecoration: "none",
        whiteSpace: "nowrap",
        backdropFilter: "blur(10px)",
        WebkitBackdropFilter: "blur(10px)",
        opacity: hidden ? 0 : 0.85,
        pointerEvents: hidden ? "none" : "auto",
        transition: "opacity 250ms ease",
      }}
    >
      ← Hub
    </CinematicHubLink>
  );
}
