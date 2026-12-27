import { useEffect, useRef, useState } from "react";
import { Button, Flex, Heading, Text } from "@radix-ui/themes";
import { Check, House, Play, RotateCcw, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { fill } from "@/lib/i18n";
import { totalPractice, update, useData } from "@/lib/store";
import { countWords, wordsPerMinute } from "@/lib/text";
import { useApp } from "./AppProvider";
import { Screen } from "./Screen";
import { Steps } from "./Steps";

const TEXTS_PER_CHECK = 3;
/** Nobody reads a text this fast, so an earlier press was an accident. */
const MIN_READING_MS = 3_000;

type Reading = { wpm: number; correct: boolean };
type Phase = "intro" | "countdown" | "read" | "question" | "result";

export function CheckScreen() {
  const { locale, t } = useApp();
  const data = useData();
  const [phase, setPhase] = useState<Phase>("intro");
  const [set, setSet] = useState<0 | 1>(0);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(3);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [previous, setPrevious] = useState<number | null>(null);
  const [wpm, setWpm] = useState(0);
  const shownAt = useRef(0);

  useEffect(() => {
    if (phase !== "countdown") return;
    const timer = setTimeout(() => {
      if (count > 1) setCount(count - 1);
      else setPhase("read");
    }, 1000);
    return () => clearTimeout(timer);
  }, [phase, count]);

  useEffect(() => {
    if (phase === "read") shownAt.current = performance.now();
  }, [phase]);

  const current = t.checkTexts[set * TEXTS_PER_CHECK + index];

  const countDown = () => {
    setCount(3);
    setPhase("countdown");
  };

  const begin = () => {
    // Results are only comparable within a language, so look at the last one here.
    const last = data.checks.filter((check) => check.locale === locale).at(-1);
    setPrevious(last?.wpm ?? null);
    setSet(last?.set === 0 ? 1 : 0);
    setIndex(0);
    setReadings([]);
    countDown();
  };

  const doneReading = () => {
    const ms = performance.now() - shownAt.current;
    if (ms < MIN_READING_MS) return;
    setWpm(wordsPerMinute(countWords(current.text), ms));
    setPhase("question");
  };

  const answer = (value: boolean) => {
    const all = [...readings, { wpm, correct: value === current.answer }];
    setReadings(all);
    if (all.length < TEXTS_PER_CHECK) {
      setIndex(index + 1);
      countDown();
      return;
    }
    const mean = Math.round(all.reduce((sum, reading) => sum + reading.wpm, 0) / all.length);
    update((d) => ({
      checks: [
        ...d.checks,
        {
          at: Date.now(),
          locale,
          wpm: mean,
          correct: all.filter((reading) => reading.correct).length,
          practicedMs: totalPractice(d),
          set,
        },
      ],
    }));
    setWpm(mean);
    setPhase("result");
  };

  if (phase === "intro") {
    return (
      <Screen title={t.check.title}>
        {() => (
          <>
            <Steps steps={t.check.steps} />
            <div className="row">
              <Button className="primary" size="4" onClick={begin}>
                <Play />
                {t.check.start}
              </Button>
            </div>
          </>
        )}
      </Screen>
    );
  }

  if (phase === "result") {
    return (
      <Screen>
        {() => (
          <>
            <Heading as="h1" size="7">
              {t.check.result}
            </Heading>
            <Text size="9" weight="bold">
              {fill(t.common.wpm, { n: wpm })}
            </Text>
            {previous !== null && <Text size="6">{fill(t.check.previous, { n: previous })}</Text>}
            <Text size="6">
              {fill(t.check.correct, { n: readings.filter((reading) => reading.correct).length })}
            </Text>
            <Text size="5">{t.check.resultHint}</Text>
            <div className="row">
              <Button asChild size="4">
                <a href={`/${locale}/`}>
                  <House />
                  {t.check.home}
                </a>
              </Button>
              <Button size="4" variant="soft" onClick={begin}>
                <RotateCcw />
                {t.check.again}
              </Button>
            </div>
          </>
        )}
      </Screen>
    );
  }

  return (
    <Screen>
      {() => (
        <>
          <Text size="5">{fill(t.check.textOf, { n: index + 1 })}</Text>
          {phase === "countdown" && (
            <Flex direction="column" gap="2">
              <Text size="7">{t.check.getReady}</Text>
              <span className="countdown">{count}</span>
            </Flex>
          )}
          {phase === "read" && (
            <>
              <p className="check-text">{current.text}</p>
              <div className="row">
                <Button className="primary" size="4" onClick={doneReading}>
                  <Check />
                  {t.check.done}
                </Button>
              </div>
            </>
          )}
          {phase === "question" && (
            <>
              <Heading as="h1" size="8">
                {current.question}
              </Heading>
              <div className="row">
                <Button className="primary" size="4" onClick={() => answer(true)}>
                  <ThumbsUp />
                  {t.check.yes}
                </Button>
                <Button className="primary" size="4" onClick={() => answer(false)}>
                  <ThumbsDown />
                  {t.check.no}
                </Button>
              </div>
              <div className="row">
                <Button size="4" variant="soft" onClick={countDown}>
                  <RotateCcw />
                  {t.check.readAgain}
                </Button>
              </div>
            </>
          )}
          <div className="row check-exit">
            <Button size="4" variant="outline" onClick={begin}>
              <RotateCcw />
              {t.common.startOver}
            </Button>
            <Button size="4" variant="outline" onClick={() => setPhase("intro")}>
              <X />
              {t.common.stop}
            </Button>
          </div>
        </>
      )}
    </Screen>
  );
}
