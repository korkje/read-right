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

function starterText({ locale, t }: App): SavedText {
  return { id: `starter-${locale}`, title: t.starter.title, text: t.starter.text };
}

/** The texts that come with the app. */
export function builtInTexts(app: App): SavedText[] {
  const stories = app.t.stories.map((story) => ({
    ...story,
    id: `story-${app.locale}-${story.id}`,
  }));
  return [starterText(app), ...stories];
}

/** Every text there is to read, in the order they are listed. */
function allTexts(app: App, data: Data): SavedText[] {
  return [...data.texts, ...builtInTexts(app)];
}

/** The first unread text after this one, going round to the start of the list. */
export function nextText(app: App, data: Data, id: string): SavedText | undefined {
  const all = allTexts(app, data);
  const index = all.findIndex((text) => text.id === id);
  return [...all.slice(index + 1), ...all.slice(0, index)].find(
    (text) => !data.finished.includes(text.id),
  );
}

/** The chosen text, or the built-in story when none is chosen. */
export function currentText(app: App, data: Data): SavedText {
  return allTexts(app, data).find((text) => text.id === data.currentId) ?? starterText(app);
}
