import { useState } from "react";
import { Button, Callout, Flex, Heading, Link, Text } from "@radix-ui/themes";
import { BookOpen, Play, TriangleAlert } from "lucide-react";
import { useData } from "@/lib/store";
import { currentText, useApp } from "./AppProvider";
import { Player } from "./Player";
import { Screen } from "./Screen";
import { Steps } from "./Steps";

/** Explains the exercise every time, so nobody has to remember it. */
export function PracticeScreen() {
  const app = useApp();
  const { locale, t } = app;
  const current = currentText(app, useData());
  const [playing, setPlaying] = useState(false);
  return playing ? (
    <Player key={current.id} />
  ) : (
    <Screen title={t.practice.title}>
      {(data) => {
        const text = currentText(app, data);
        return (
          <>
            <Flex direction="column" gap="5">
              <Steps steps={t.practice.steps} />
              <Callout.Root size="2" color="amber" highContrast>
                <Callout.Icon>
                  <TriangleAlert />
                </Callout.Icon>
                <Callout.Text size="4">{t.practice.warning}</Callout.Text>
              </Callout.Root>
            </Flex>
            <Flex direction="column" gap="3">
              <Heading as="h2" size="5">
                {t.home.text}: {text.title}
              </Heading>
              {text.credit && <Text size="4">{text.credit}</Text>}
              {text.source && (
                <Text size="4">
                  <Link underline="always" href={text.source} target="_blank" rel="noreferrer">
                    Wikipedia
                  </Link>
                  , CC BY-SA 4.0
                </Text>
              )}
              <div className="row">
                <Button className="primary" size="3" onClick={() => setPlaying(true)}>
                  <Play />
                  {(data.positions[text.id] ?? 0) > 0 ? t.practice.resume : t.practice.start}
                </Button>
                <Button asChild size="3" variant="soft">
                  <a href={`/${locale}/texts/`}>
                    <BookOpen />
                    {t.home.changeText}
                  </a>
                </Button>
              </div>
            </Flex>
          </>
        );
      }}
    </Screen>
  );
}
