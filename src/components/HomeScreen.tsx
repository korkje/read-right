import { Button, Callout, Flex, Heading, Text } from "@radix-ui/themes";
import { fill } from "@/lib/i18n";
import { dayKey, isCheckDue } from "@/lib/store";
import { currentText, useApp } from "./AppProvider";
import { LanguageSelect } from "./LanguageSelect";
import { Screen } from "./Screen";
import { SideChoice } from "./SideChoice";

export function HomeScreen() {
  const app = useApp();
  const { locale, t } = app;
  return (
    <Screen>
      {(data) => {
        if (data.side === null) {
          return (
            <>
              <Heading as="h1" size="8">
                Read-Right
              </Heading>
              <Text size="6">{t.common.tagline}</Text>
              <Heading as="h2" size="7">
                {t.home.sideQuestion}
              </Heading>
              <Text size="5">{t.home.sideHelp}</Text>
              <SideChoice value={null} />
              <LanguageSelect />
            </>
          );
        }
        const text = currentText(app, data);
        const started = (data.positions[text.id] ?? 0) > 0;
        const minutes = Math.floor((data.days[dayKey()] ?? 0) / 60_000);
        const due = isCheckDue(data);
        return (
          <>
            <Heading as="h1" size="8">
              Read-Right
            </Heading>
            <Flex direction="column" gap="3" className="block">
              <Text size="6">{fill(t.home.today, { n: minutes })}</Text>
              <Button asChild size="4">
                <a href={`/${locale}/practice/`}>
                  {started ? t.home.continue : t.home.start}
                </a>
              </Button>
              <Text size="5">{text.title}</Text>
              <Button asChild size="4" variant="soft">
                <a href={`/${locale}/texts/`}>{t.home.changeText}</a>
              </Button>
            </Flex>
            <Flex direction="column" gap="3" className="block">
              {due && (
                <Callout.Root size="3">
                  <Callout.Text size="5">{t.home.checkDue}</Callout.Text>
                </Callout.Root>
              )}
              <Button asChild size="4" variant="soft">
                <a href={`/${locale}/check/`}>{t.home.check}</a>
              </Button>
              <Text size="4">{t.home.checkHint}</Text>
            </Flex>
            <div className="row">
              <Button asChild size="4" variant="outline">
                <a href={`/${locale}/progress/`}>{t.home.progress}</a>
              </Button>
              <Button asChild size="4" variant="outline">
                <a href={`/${locale}/settings/`}>{t.home.settings}</a>
              </Button>
              <Button asChild size="4" variant="outline">
                <a href={`/${locale}/about/`}>{t.home.about}</a>
              </Button>
            </div>
          </>
        );
      }}
    </Screen>
  );
}
