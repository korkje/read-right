import { Button, Callout, Flex, Heading, Link, Text } from "@radix-ui/themes";
import { BookOpen, ChartLine, Info, Play, Settings, Timer } from "lucide-react";
import { checkReason, update } from "@/lib/store";
import { currentText, useApp } from "./AppProvider";
import { Install } from "./Install";
import { Screen } from "./Screen";
import { Today } from "./Today";

export function HomeScreen() {
  const app = useApp();
  const { locale, t } = app;
  return (
    <Screen>
      {(data) => {
        const text = currentText(app, data);
        const started = (data.positions[text.id] ?? 0) > 0;
        const reason = checkReason(data, locale);
        const practice = (
          <Flex direction="column" gap="3" className="block">
            <Heading as="h2" size="6">
              {t.practice.title}
            </Heading>
            <Text size="5">{t.home.practiceHint}</Text>
            <Today data={data} />
            <Text size="5">
              {t.home.text}: <strong>{text.title}</strong>
            </Text>
            <Button asChild size="4" variant={reason ? "soft" : "solid"}>
              <a href={`/${locale}/practice/`}>
                <Play />
                {started ? t.practice.resume : t.practice.start}
              </a>
            </Button>
            <Button asChild size="4" variant={reason ? "outline" : "soft"}>
              <a href={`/${locale}/texts/`}>
                <BookOpen />
                {t.home.changeText}
              </a>
            </Button>
          </Flex>
        );
        const check = (
          <Flex direction="column" gap="3" className="block">
            <Heading as="h2" size="6">
              {t.check.title}
            </Heading>
            {reason && (
              <Callout.Root size="2" highContrast>
                <Callout.Text size="5">{t.home[reason]}</Callout.Text>
              </Callout.Root>
            )}
            <Text size="5">{t.home.checkHint}</Text>
            <Button asChild size="4" variant={reason ? "solid" : "soft"}>
              <a href={`/${locale}/check/`}>
                <Timer />
                {t.home.check}
              </a>
            </Button>
          </Flex>
        );
        return (
          <>
            <Flex direction="column" gap="2" className="intro">
              <Heading as="h1" size="8">
                Read-Right
              </Heading>
              <Text size="5">{t.common.tagline}</Text>
              <Text size="4">
                <Link href={`/${locale}/about/#research`} underline="always">
                  {t.home.independent}
                </Link>
              </Text>
            </Flex>
            {/* A test that is due comes first, but never blocks practice. */}
            {reason ? check : practice}
            {reason ? practice : check}
            <div className="row menu section">
              <Button asChild size="4" variant="outline">
                <a href={`/${locale}/progress/`}>
                  <ChartLine />
                  {t.home.progress}
                </a>
              </Button>
              <Button asChild size="4" variant="outline">
                <a href={`/${locale}/settings/`}>
                  <Settings />
                  {t.home.settings}
                </a>
              </Button>
              <Button asChild size="4" variant="outline">
                <a href={`/${locale}/about/`}>
                  <Info />
                  {t.home.about}
                </a>
              </Button>
            </div>
            {/* Last, because it can appear after the rest and must not move it. */}
            {!data.installHidden && (
              <Install onHide={() => update(() => ({ installHidden: true }))} />
            )}
          </>
        );
      }}
    </Screen>
  );
}
