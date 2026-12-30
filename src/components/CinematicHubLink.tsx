"use client";

import { useEffect, useState, type AnchorHTMLAttributes } from "react";

const MAIN_HUB = "https://clutchscale.com/cinematic-hub";
const SHOWCASE_HOST = "signature-3d-web-production.up.railway.app";
const SHOWCASE_HUB = "https://signature-3d-web-production.up.railway.app/cinematic-hub";
const STORAGE_KEY = "clutchscale:cinematic-hub-return";

export type HubOrigin = "main" | "showcase";

let current: HubOrigin | null = null;
const listeners = new Set<(value: HubOrigin) => void>();

function readSaved(): HubOrigin {
  try {
    return window.sessionStorage.getItem(STORAGE_KEY) === "showcase" ? "showcase" : "main";
  } catch {
    return "main";
  }
}

export function setHubReturn(value: HubOrigin) {
  current = value;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Storage may be unavailable; the in-memory value still works.
  }
  listeners.forEach((listener) => listener(value));
}

export function resolveHubReturn(): HubOrigin {
  if (current !== null) return current;

  let value: HubOrigin = "main";
  const from = new URLSearchParams(window.location.search).get("from");
  const navigation = window.performance?.getEntriesByType?.("navigation")[0] as
    | PerformanceNavigationTiming
    | undefined;

  if (from === "showcase-hub") {
    value = "showcase";
  } else if (from === "clutchscale") {
    value = "main";
  } else {
    let referrer: URL | null = null;
    try {
      referrer = document.referrer ? new URL(document.referrer) : null;
    } catch {
      referrer = null;
    }

    const showcaseReferrer =
      referrer !== null &&
      (referrer.hostname === SHOWCASE_HOST);
    const path = referrer ? referrer.pathname.replace(/\/$/, "") : "";

    if (referrer && ["clutchscale.com", "www.clutchscale.com"].includes(referrer.hostname)) {
      value = "main";
    } else if (showcaseReferrer && (path === "" || path === "/cinematic" || path === "/cinematic-hub")) {
      value = "showcase";
    } else if (navigation?.type === "reload" || navigation?.type === "back_forward") {
      value = readSaved();
    } else if (referrer && referrer.origin === window.location.origin) {
      value = readSaved();
    }
  }

  current = value;
  try {
    window.sessionStorage.setItem(STORAGE_KEY, value);
  } catch {
    // Ignore unavailable storage.
  }
  return value;
}

export function CinematicHubLink({
  arrow = true,
  ...props
}: AnchorHTMLAttributes<HTMLAnchorElement> & { arrow?: boolean }) {
  const [href, setHref] = useState(MAIN_HUB);

  useEffect(() => {
    const update = (value: HubOrigin) => setHref(value === "showcase" ? SHOWCASE_HUB : MAIN_HUB);
    update(resolveHubReturn());
    listeners.add(update);
    return () => {
      listeners.delete(update);
    };
  }, []);

  return (
    <a
      {...props}
      href={href}
      aria-label="Back to Cinematic Hub"
      data-cinematic-hub-back="true"
      onClick={(event) => {
        props.onClick?.(event);
        if (event.defaultPrevented) return;
        const destination = resolveHubReturn() === "showcase" ? SHOWCASE_HUB : MAIN_HUB;
        event.currentTarget.href = destination;
      }}
    >
      {props.children !== undefined ? props.children : (
        <>
          {arrow ? <span aria-hidden="true">←</span> : null}
          <span>Cinematic Hub</span>
        </>
      )}
    </a>
  );
}
