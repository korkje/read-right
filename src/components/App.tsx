import { Theme } from "@radix-ui/themes";
import { ThemeProvider } from "next-themes";
import type { Dictionary } from "@/content/types";
import type { Locale } from "@/lib/i18n";
import { onPhone } from "@/lib/store";
import { AboutScreen } from "./AboutScreen";
import { AppProvider } from "./AppProvider";
import { CheckScreen } from "./CheckScreen";
import { HomeScreen } from "./HomeScreen";
import { PracticeScreen } from "./PracticeScreen";
import { ProgressScreen } from "./ProgressScreen";
import { SettingsScreen } from "./SettingsScreen";
import { TextsScreen } from "./TextsScreen";

const SCREENS = {
  home: HomeScreen,
  practice: PracticeScreen,
  check: CheckScreen,
  texts: TextsScreen,
  progress: ProgressScreen,
  settings: SettingsScreen,
  about: AboutScreen,
};

type Page = keyof typeof SCREENS;
export const PAGES = Object.keys(SCREENS) as Page[];

type Props = { locale: Locale; t: Dictionary; page: Page };

/** The whole page as one island. Theme keeps appearance="inherit", so that
 * the class next-themes puts on <html> decides between light and dark. */
export function App({ locale, t, page }: Props) {
  const CurrentScreen = SCREENS[page];
  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <Theme accentColor="indigo" grayColor="slate" radius="large" scaling={onPhone ? "95%" : "100%"}>
        <AppProvider locale={locale} t={t}>
          <CurrentScreen />
        </AppProvider>
      </Theme>
    </ThemeProvider>
  );
}
