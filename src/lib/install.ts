import { useSyncExternalStore } from "react";
import { update } from "./store";

type InstallEvent = Event & { prompt: () => Promise<{ outcome: "accepted" | "dismissed" }> };

declare global {
  interface Window {
    /** Set by a script in the page's head, since it can come before the app. */
    installEvent?: InstallEvent | null;
    installed?: boolean;
  }
}

function subscribe(listener: () => void): () => void {
  window.addEventListener("appinstalled", listener);
  return () => window.removeEventListener("appinstalled", listener);
}

/** Whether this is the installed app, or it was installed just now. */
export function useInstalled(): boolean {
  return useSyncExternalStore(
    subscribe,
    () =>
      window.installed === true ||
      matchMedia("(display-mode: standalone)").matches ||
      (navigator as { standalone?: boolean }).standalone === true,
  );
}

export function isIos(): boolean {
  return (
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    // An iPad says it is a Mac, but no Mac has a touch screen.
    (navigator.userAgent.includes("Macintosh") && navigator.maxTouchPoints > 1)
  );
}

/** Opens the browser's own question. Returns false if it has none. */
export function askToInstall(): boolean {
  const event = window.installEvent;
  if (!event) return false;
  // It can only be used once.
  window.installEvent = null;
  void event.prompt().then(({ outcome }) => {
    if (outcome === "accepted") update(() => ({ installHidden: true }));
  });
  return true;
}
