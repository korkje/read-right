import { useEffect, useRef, useState } from "react";
import { Button, Card, Flex, Heading, Text } from "@radix-ui/themes";
import { Check, House, Minus, Play, Plus, RotateCcw, ThumbsDown, ThumbsUp, X } from "lucide-react";
import { fill } from "@/lib/i18n";
import { CHECK_SIZE, checksIn, clamp, totalPractice, update, useData } from "@/lib/store";
import { countWords, wordsPerMinute } from "@/lib/text";
import { useWakeLock } from "@/lib/wakeLock";
import { useApp } from "./AppProvider";
import { Countdown } from "./Countdown";
import { Screen } from "./Screen";
import { Steps } from "./Steps";

const TEXTS_PER_CHECK = 3;
/** Faster than anyone reads these, so a tap by accident. */
const MAX_WPM = 500;

type Reading = { wpm: number; correct: boolean };
type Phase = "intro" | "countdown" | "interrupted" | "read" | "question" | "result";

export function CheckScreen() {
  const { locale, t } = useApp();
  const data = useData();
  const [phase, setPhase] = useState<Phase>("intro");
  const [set, setSet] = useState(0);
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [readings, setReadings] = useState<Reading[]>([]);
  const [previous, setPrevious] = useState<{ wpm: number; same: boolean } | null>(null);
  const [wpm, setWpm] = useState(0);
  const shownAt = useRef(0);

  useEffect(() => {
    if (phase === "read") shownAt.current = performance.now();
  }, [phase]);

  useWakeLock(phase === "countdown" || phase === "read" || phase === "question");

  // Time spent away would count as reading time, so the text starts again.
  useEffect(() => {
    if (phase !== "countdown" && phase !== "read") return;
    const interrupt = () => {
      if (document.hidden) setPhase("interrupted");
    };
    document.addEventListener("visibilitychange", interrupt);
    return () => document.removeEventListener("visibilitychange", interrupt);
  }, [phase]);

  const current = t.checkTexts[set * TEXTS_PER_CHECK + index];

  const countDown = () => {
    setAttempt(attempt + 1);
    setPhase("countdown");
  };

  const begin = () => {
    const checks = checksIn(data, locale);
    const last = checks.at(-1);
    const next = last ? (last.set + 1) % (t.checkTexts.length / TEXTS_PER_CHECK) : 0;
    // The same texts give the fairest comparison, once they have come round again.
    const same = checks.findLast((check) => check.set === next);
    const compared = same ?? last;
    setPrevious(compared ? { wpm: compared.wpm, same: compared === same } : null);
    setSet(next);
    setIndex(0);
    setReadings([]);
    countDown();
  };

  const doneReading = () => {
    const ms = performance.now() - shownAt.current;
    const speed = wordsPerMinute(countWords(current.text), ms);
    if (speed > MAX_WPM) return;
    setWpm(speed);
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
    // Asks the browser not to clear the results when it needs room.
    void navigator.storage?.persist?.();
    setWpm(mean);
    setPhase("result");
  };

  const fontSize = `${data.checkSize / 16}rem`;

  if (phase === "intro") {
    const changeSize = (by: number) =>
      update((d) => ({ checkSize: clamp(d.checkSize + by, CHECK_SIZE) }));
    const steps = <Steps steps={t.check.steps} />;
    const size = (
      <Flex direction="column" gap="3">
        <Heading as="h2" size="5">
          {t.practice.size}
        </Heading>
        <Text size="4">{t.check.sizeHint}</Text>
        <div className="row">
          <Button
            size="3"
            variant="outline"
            disabled={data.checkSize <= CHECK_SIZE.min}
            onClick={() => changeSize(-CHECK_SIZE.step)}
          >
            <Minus />
            {t.practice.smaller}
          </Button>
          <Button
            size="3"
            variant="outline"
            disabled={data.checkSize >= CHECK_SIZE.max}
            onClick={() => changeSize(CHECK_SIZE.step)}
          >
            <Plus />
            {t.practice.larger}
          </Button>
        </div>
        <Card size="2">
          <Text as="p" size="4" color="gray" mb="2">
            {t.check.sizePreview}
          </Text>
          <p className="still-text" style={{ fontSize }}>
            {/* Not one of the test's own texts, which should be new to the reader. */}
            {t.starter.text.slice(0, t.starter.text.indexOf(".") + 1)}
          </p>
        </Card>
      </Flex>
    );
    // Chosen before the first test, then left alone unless it has to change.
    const first = data.checks.length === 0;
    return (
      <Screen title={t.check.title}>
        {() => (
          <>
            {first && steps}
            <Flex direction="column" gap="5">
              {first ? size : steps}
              <div className="row">
                <Button className="primary" size="3" onClick={begin}>
                  <Play />
                  {t.check.start}
                </Button>
              </div>
            </Flex>
            {!first && size}
          </>
        )}
      </Screen>
    );
  }

  if (phase === "result") {
    return (
      <Screen>
        {() => (
          <Flex direction="column" gap="5">
            <Heading as="h1" size="6">
              {t.check.result}
            </Heading>
            <Text size="8" weight="bold">
              {fill(t.common.wpm, { n: wpm })}
            </Text>
            {previous && (
              <Text size="5">
                {fill(previous.same ? t.check.previousSame : t.check.previous, { n: previous.wpm })}
              </Text>
            )}
            <Text size="5">
              {fill(t.check.correct, { n: readings.filter((reading) => reading.correct).length })}
            </Text>
            <Text size="4">{t.check.resultHint}</Text>
            <div className="row">
              <Button asChild size="3">
                <a href={`/${locale}/`}>
                  <House />
                  {t.check.home}
                </a>
              </Button>
              <Button size="3" variant="soft" onClick={begin}>
                <RotateCcw />
                {t.check.again}
              </Button>
            </div>
          </Flex>
        )}
      </Screen>
    );
  }

  return (
    <Screen>
      {() => (
        <Flex direction="column" gap="5">
          <Text size="4">{fill(t.check.textOf, { n: index + 1 })}</Text>
          {phase === "countdown" && (
            <Flex direction="column" gap="2">
              <Text size="6">{t.check.getReady}</Text>
              <Countdown key={attempt} onDone={() => setPhase("read")} />
            </Flex>
          )}
          {phase === "read" && (
            <>
              <p className="still-text check-text" style={{ fontSize }}>
                {current.text}
              </p>
              <div className="row check-done">
                <Button className="primary" size="3" onClick={doneReading}>
                  <Check />
                  {t.check.done}
                </Button>
              </div>
            </>
          )}
          {phase === "interrupted" && (
            <>
              <Text size="6">{t.check.interrupted}</Text>
              <div className="row">
                <Button className="primary" size="3" onClick={countDown}>
                  <Play />
                  {t.check.start}
                </Button>
              </div>
            </>
          )}
          {phase === "question" && (
            <>
              <Heading as="h1" size="7">
                {current.question}
              </Heading>
              <div className="row">
                <Button className="primary" size="3" onClick={() => answer(true)}>
                  <ThumbsUp />
                  {t.check.yes}
                </Button>
                <Button className="primary" size="3" onClick={() => answer(false)}>
                  <ThumbsDown />
                  {t.check.no}
                </Button>
              </div>
              <div className="row">
                <Text size="4">{t.check.problem}</Text>
                <Button size="3" variant="soft" onClick={countDown}>
                  <RotateCcw />
                  {t.practice.readAgain}
                </Button>
              </div>
            </>
          )}
          <div className="row check-exit">
            <Button size="3" variant="outline" onClick={begin}>
              <RotateCcw />
              {t.common.startOver}
            </Button>
            <Button size="3" variant="outline" onClick={() => setPhase("intro")}>
              <X />
              {t.common.stop}
            </Button>
          </div>
        </Flex>
      )}
    </Screen>
  );
}
