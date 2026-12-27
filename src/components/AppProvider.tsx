import { createContext, useContext } from "react";
import type { Dictionary } from "@/content/types";
import type { Locale } from "@/lib/i18n";
import type { Data, SavedText } from "@/lib/store";

type App = { locale: Locale; t: Dictionary };
const AppContext = createContext<App | null>(null);

export function AppProvider({ locale, t, children }: App & { children: React.ReactNode }) {
  return <AppContext.Provider value={{ locale, t }}>{children}</AppContext.Provider>;
}

export function useApp(): App {
  const app = useContext(AppContext);
  if (!app) throw new Error("useApp must be used inside AppProvider");
  return app;
}

export function starterText({ locale, t }: App): SavedText {
  return { id: `starter-${locale}`, title: t.starter.title, text: t.starter.text };
}

/** The chosen text, or the built-in story when none is chosen. */
export function currentText(app: App, data: Data): SavedText {
  return data.texts.find((text) => text.id === data.currentId) ?? starterText(app);
}
