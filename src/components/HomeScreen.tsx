import { Button, Callout, Flex, Heading, Text } from "@radix-ui/themes";
import { fill } from "@/lib/i18n";
import { dayKey, isCheckDue } from "@/lib/store";
import { currentText, useApp } from "./AppProvider";
import { LanguageSelect } from "./LanguageSelect";
import { Screen } from "./Screen";

export function HomeScreen() {
  const app = useApp();
  const { locale, t } = app;
  return (
    <Screen>
      {(data) => {
        const text = currentText(app, data);
        const started = (data.positions[text.id] ?? 0) > 0;
        const minutes = Math.floor((data.days[dayKey()] ?? 0) / 60_000);
        const neverChecked = data.checks.length === 0;
        const suggestion = neverChecked
          ? t.home.checkFirst
          : isCheckDue(data)
            ? t.home.checkDue
            : null;
        return (
          <>
            <Flex direction="column" gap="2">
              <Heading as="h1" size="8">
                Read-Right
              </Heading>
              <Text size="5">{t.common.tagline}</Text>
            </Flex>
            <Flex direction="column" gap="3" className="block">
              <Heading as="h2" size="6">
                {t.practice.title}
              </Heading>
              <Text size="5">{fill(t.home.today, { n: minutes })}</Text>
              <Text size="5">
                {t.home.text}: <strong>{text.title}</strong>
              </Text>
              <Button asChild size="4">
                <a href={`/${locale}/practice/`}>{started ? t.home.continue : t.home.start}</a>
              </Button>
              <Button asChild size="4" variant="soft">
                <a href={`/${locale}/texts/`}>{t.home.changeText}</a>
              </Button>
            </Flex>
            <Flex direction="column" gap="3" className="block">
              <Heading as="h2" size="6">
                {t.check.title}
              </Heading>
              {suggestion && (
                <Callout.Root size="2" highContrast>
                  <Callout.Text size="5">{suggestion}</Callout.Text>
                </Callout.Root>
              )}
              <Text size="5">{t.home.checkHint}</Text>
              <Button asChild size="4" variant="soft">
                <a href={`/${locale}/check/`}>{t.home.check}</a>
              </Button>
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
              <LanguageSelect />
            </div>
          </>
        );
      }}
    </Screen>
  );
}
