import { Button, Callout, Flex, Heading, Link, Text } from "@radix-ui/themes";
import { BookOpen, ChartLine, Info, Play, Settings, Timer } from "lucide-react";
import { checkReason } from "@/lib/store";
import { currentText, useApp } from "./AppProvider";
import { InstallBanner } from "./Install";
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
            <Heading as="h2" size="5">
              {t.practice.title}
            </Heading>
            <Text size="4">{t.home.practiceHint}</Text>
            <Today data={data} />
            <Text size="4">
              {t.home.text}: <strong>{text.title}</strong>
            </Text>
            <Button asChild size="3" variant={reason ? "soft" : "solid"}>
              <a href={`/${locale}/practice/`}>
                <Play />
                {started ? t.practice.resume : t.practice.start}
              </a>
            </Button>
            <Button asChild size="3" variant={reason ? "outline" : "soft"}>
              <a href={`/${locale}/texts/`}>
                <BookOpen />
                {t.home.changeText}
              </a>
            </Button>
          </Flex>
        );
        const check = (
          <Flex direction="column" gap="3" className="block">
            <Heading as="h2" size="5">
              {t.check.title}
            </Heading>
            {reason && (
              <Callout.Root size="2" highContrast>
                <Callout.Icon>
                  <Info />
                </Callout.Icon>
                <Callout.Text size="4">{t.home[reason]}</Callout.Text>
              </Callout.Root>
            )}
            <Text size="4">{t.home.checkHint}</Text>
            <Button asChild size="3" variant={reason ? "solid" : "soft"}>
              <a href={`/${locale}/check/`}>
                <Timer />
                {t.home.check}
              </a>
            </Button>
          </Flex>
        );
        return (
          <>
            <Flex direction="column" gap="5">
              <InstallBanner />
              <Flex direction="column" gap="2" className="intro">
                <Flex align="center" gap="3">
                  <img className="logo" src="/icon.svg" alt="" />
                  <Heading as="h1" size="7">
                    Read-Right
                  </Heading>
                </Flex>
                <Text size="4">{t.common.tagline}</Text>
                <Text size="4">
                  <Link href={`/${locale}/about/#research`} underline="always">
                    {t.home.independent}
                  </Link>
                </Text>
              </Flex>
            </Flex>
            {/* A test that is due comes first, but never blocks practice. */}
            {reason ? check : practice}
            {reason ? practice : check}
            <div className="row menu">
              <Button asChild size="3" variant="outline">
                <a href={`/${locale}/progress/`}>
                  <ChartLine />
                  {t.home.progress}
                </a>
              </Button>
              <Button asChild size="3" variant="outline">
                <a href={`/${locale}/settings/`}>
                  <Settings />
                  {t.home.settings}
                </a>
              </Button>
              <Button asChild size="3" variant="outline">
                <a href={`/${locale}/about/`}>
                  <Info />
                  {t.home.about}
                </a>
              </Button>
            </div>
          </>
        );
      }}
    </Screen>
  );
}
