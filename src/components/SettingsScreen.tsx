import { Button, Flex, Heading } from "@radix-ui/themes";
import { Monitor, Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useApp } from "./AppProvider";
import { InstallSection } from "./Install";
import { LanguageSelect } from "./LanguageSelect";
import { Screen } from "./Screen";
import { YourData } from "./YourData";

const APPEARANCES = [
  ["system", Monitor],
  ["light", Sun],
  ["dark", Moon],
] as const;

export function SettingsScreen() {
  const { t } = useApp();
  const { theme, setTheme } = useTheme();
  return (
    <Screen title={t.settings.title}>
      {() => (
        <>
          <Flex direction="column" gap="3" align="start">
            <Heading as="h2" size="5">
              {t.settings.language}
            </Heading>
            <LanguageSelect />
          </Flex>
          <Flex direction="column" gap="3">
            <Heading as="h2" size="5">
              {t.settings.appearance}
            </Heading>
            <div className="row">
              {APPEARANCES.map(([appearance, Icon]) => (
                <Button
                  key={appearance}
                  size="3"
                  variant={theme === appearance ? "solid" : "soft"}
                  aria-pressed={theme === appearance}
                  onClick={() => setTheme(appearance)}
                >
                  <Icon />
                  {t.settings[appearance]}
                </Button>
              ))}
            </div>
          </Flex>
          <InstallSection />
          <YourData />
        </>
      )}
    </Screen>
  );
}
