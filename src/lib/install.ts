import { useSyncExternalStore } from "react";

type InstallEvent = Event & { prompt: () => Promise<unknown> };

declare global {
  interface Window {
    /** Set by a script in the page's head, since it can come before the app. */
    installEvent?: InstallEvent | null;
    installed?: boolean;
  }
}

/** How this browser installs the site, or "installed" when there is no need. */
export type InstallWay = "installed" | "button" | "ios" | "menu";

function way(): InstallWay {
  const standalone =
    matchMedia("(display-mode: standalone)").matches ||
    (navigator as { standalone?: boolean }).standalone === true;
  if (standalone || window.installed) return "installed";
  if (window.installEvent) return "button";
  // An iPad says it is a Mac, but no Mac has a touch screen.
  const ios =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "menu";
}

function subscribe(listener: () => void): () => void {
  window.addEventListener("installchange", listener);
  return () => window.removeEventListener("installchange", listener);
}

export function useInstallWay(): InstallWay {
  return useSyncExternalStore(subscribe, way);
}

/** Opens the browser's own question. It can only be used once per page. */
export function install(): void {
  const event = window.installEvent;
  window.installEvent = null;
  void event?.prompt();
  window.dispatchEvent(new Event("installchange"));
}
