import { useState } from "react";
import { Button, Callout, Heading, Text } from "@radix-ui/themes";
import { BookOpen, Play } from "lucide-react";
import { currentText, useApp } from "./AppProvider";
import { Player } from "./Player";
import { Screen } from "./Screen";
import { Steps } from "./Steps";

/** Explains the exercise every time, so nobody has to remember it. */
export function PracticeScreen() {
  const app = useApp();
  const { locale, t } = app;
  const [playing, setPlaying] = useState(false);
  return playing ? (
    <Player />
  ) : (
    <Screen title={t.practice.title}>
      {(data) => {
        const text = currentText(app, data);
        return (
          <>
            <Steps steps={t.practice.steps} />
            <Callout.Root size="2" color="amber" highContrast>
              <Callout.Text size="5">{t.practice.warning}</Callout.Text>
            </Callout.Root>
            <Heading as="h2" size="6">
              {t.home.text}: {text.title}
            </Heading>
            {text.source && (
              <Text size="4">
                <a href={text.source} target="_blank" rel="noreferrer">
                  Wikipedia
                </a>
                , CC BY-SA 4.0
              </Text>
            )}
            <div className="row">
              <Button className="primary" size="4" onClick={() => setPlaying(true)}>
                <Play />
                {t.practice.start}
              </Button>
              <Button asChild size="4" variant="soft">
                <a href={`/${locale}/texts/`}>
                  <BookOpen />
                  {t.home.changeText}
                </a>
              </Button>
            </div>
          </>
        );
      }}
    </Screen>
  );
}
