import { AlertDialog, Button, Flex, Heading, Text } from "@radix-ui/themes";
import { useTheme } from "next-themes";
import { clearAll } from "@/lib/store";
import { useApp } from "./AppProvider";
import { LanguageSelect } from "./LanguageSelect";
import { Screen } from "./Screen";
import { SideChoice } from "./SideChoice";

const APPEARANCES = ["system", "light", "dark"] as const;

export function SettingsScreen() {
  const { t } = useApp();
  const { theme, setTheme } = useTheme();
  return (
    <Screen title={t.settings.title}>
      {(data) => (
        <>
          <Flex direction="column" gap="3" align="start">
            <Heading as="h2" size="6">
              {t.settings.language}
            </Heading>
            <LanguageSelect />
          </Flex>
          <Flex direction="column" gap="3">
            <Heading as="h2" size="6">
              {t.settings.appearance}
            </Heading>
            <div className="row">
              {APPEARANCES.map((appearance) => (
                <Button
                  key={appearance}
                  size="4"
                  variant={theme === appearance ? "solid" : "soft"}
                  aria-pressed={theme === appearance}
                  onClick={() => setTheme(appearance)}
                >
                  {t.settings[appearance]}
                </Button>
              ))}
            </div>
          </Flex>
          <Flex direction="column" gap="3">
            <Heading as="h2" size="6">
              {t.settings.side}
            </Heading>
            <SideChoice value={data.side} />
          </Flex>
          <div className="row">
            <AlertDialog.Root>
              <AlertDialog.Trigger>
                <Button size="4" variant="outline" color="red">
                  {t.settings.delete}
                </Button>
              </AlertDialog.Trigger>
              <AlertDialog.Content maxWidth="32rem">
                <AlertDialog.Title size="7">{t.settings.delete}</AlertDialog.Title>
                <AlertDialog.Description size="5">{t.settings.deleteExplain}</AlertDialog.Description>
                <Flex gap="3" mt="5" wrap="wrap">
                  <AlertDialog.Cancel>
                    <Button size="4" variant="soft">
                      {t.settings.cancel}
                    </Button>
                  </AlertDialog.Cancel>
                  <AlertDialog.Action>
                    <Button size="4" color="red" onClick={clearAll}>
                      {t.settings.deleteConfirm}
                    </Button>
                  </AlertDialog.Action>
                </Flex>
              </AlertDialog.Content>
            </AlertDialog.Root>
          </div>
          <Text size="4">{t.about.privacy}</Text>
        </>
      )}
    </Screen>
  );
}
