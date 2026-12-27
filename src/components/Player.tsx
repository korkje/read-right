import { useEffect, useMemo, useRef, useState } from "react";
import { Button, Flex, Text } from "@radix-ui/themes";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Minus,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
} from "lucide-react";
import { Scroller } from "@/lib/scroller";
import { checkReason, clamp, dayKey, SIZE, SPEED, update, useData } from "@/lib/store";
import { scrollDistance, splitWords } from "@/lib/text";
import { currentText, nextText, useApp } from "./AppProvider";
import { Today } from "./Today";

const SAVE_EVERY_MS = 5_000;
/** A longer gap than this between frames means the page wasn't really showing. */
const MAX_FRAME_MS = 100;

export function Player() {
  const app = useApp();
  const { locale, t } = app;
  const data = useData();
  const text = currentText(app, data);
  const words = useMemo(() => splitWords(text.text), [text.text]);

  const viewport = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const scroller = useRef<Scroller | null>(null);
  const pace = useRef({ speed: data.speed, size: data.size });
  const startAt = useRef(data.positions[text.id] ?? 0);
  const [playing, setPlaying] = useState(true);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    pace.current = { speed: data.speed, size: data.size };
  }, [data.speed, data.size]);

  // Chunk widths depend on the text size, so a new size means measuring again.
  useEffect(() => {
    const created = new Scroller(viewport.current!, track.current!, words);
    created.seek(scroller.current?.position ?? startAt.current);
    scroller.current = created;
  }, [words, data.size]);

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    let last: number | null = null;
    let unsaved = 0;

    const save = (position: number) => {
      const day = dayKey();
      const ms = unsaved;
      unsaved = 0;
      update((d) => ({
        days: { ...d.days, [day]: (d.days[day] ?? 0) + ms },
        positions: { ...d.positions, [text.id]: position },
      }));
    };

    const tick = (now: number) => {
      const ms = last === null ? 0 : Math.min(now - last, MAX_FRAME_MS);
      last = now;
      unsaved += ms;
      const { speed, size } = pace.current;
      if (!scroller.current!.advance(scrollDistance(speed, size, ms))) {
        // The cleanup below saves the time; the text starts over next time.
        update((d) => ({ finished: [...new Set([...d.finished, text.id])] }));
        setFinished(true);
        setPlaying(false);
        return;
      }
      if (unsaved >= SAVE_EVERY_MS) save(scroller.current!.position);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    const pauseWhenHidden = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    // Leaving the page doesn't run the cleanup below, so save here too.
    const saveOnLeave = () => save(scroller.current!.position);
    window.addEventListener("pagehide", saveOnLeave);

    let lock: WakeLockSentinel | null = null;
    let ended = false;
    navigator.wakeLock?.request("screen").then(
      (sentinel) => {
        if (ended) void sentinel.release();
        else lock = sentinel;
      },
      () => {
        // Low battery, for one, can refuse it. Practice works without it.
      },
    );

    return () => {
      ended = true;
      cancelAnimationFrame(frame);
      document.removeEventListener("visibilitychange", pauseWhenHidden);
      window.removeEventListener("pagehide", saveOnLeave);
      void lock?.release();
      const position = scroller.current!.position;
      save(position >= words.length ? 0 : position);
    };
  }, [playing, text.id, words.length]);

  const startOver = () => {
    scroller.current!.seek(0);
    update((d) => ({ positions: { ...d.positions, [text.id]: 0 } }));
    setFinished(false);
    setPlaying(true);
  };

  const next = finished ? nextText(app, data, text.id) : undefined;
  const reason = checkReason(data);
  const changeSpeed = (by: number) => update((d) => ({ speed: clamp(d.speed + by, SPEED) }));
  const changeSize = (by: number) => update((d) => ({ size: clamp(d.size + by, SIZE) }));

  return (
    <main className="player">
      <div className="player-top">
        <Button asChild size="4" variant="soft">
          <a href={`/${locale}/`}>
            <ArrowLeft />
            {t.common.back}
          </a>
        </Button>
        <Today data={data} />
      </div>
      {/* The Pause button does the same for keyboards and screen readers. */}
      <div
        className="player-line"
        ref={viewport}
        style={{ fontSize: data.size }}
        onClick={finished ? undefined : () => setPlaying(!playing)}
      >
        {finished && (
          <Flex direction="column" align="center" gap="4" flexGrow="1" px="5">
            <Text size="8" align="center">
              {t.practice.finished}
            </Text>
            {next && !reason && (
              <Text size="6" align="center">
                {t.practice.next}: <strong>{next.title}</strong>
              </Text>
            )}
            {reason && (
              <>
                <Text size="6" align="center">
                  {t.home[reason]}
                </Text>
                <Button asChild size="4">
                  <a href={`/${locale}/check/`}>
                    <Timer />
                    {t.home.check}
                  </a>
                </Button>
              </>
            )}
          </Flex>
        )}
        <div className="player-track" ref={track} hidden={finished} />
      </div>
      <div className="player-controls">
        <div className="row">
          {finished ? (
            <>
              {next ? (
                <Button
                  className="primary"
                  size="4"
                  variant={reason ? "soft" : "solid"}
                  onClick={() => update(() => ({ currentId: next.id }))}
                >
                  <ArrowRight />
                  {t.practice.next}
                </Button>
              ) : (
                <Button asChild className="primary" size="4" variant={reason ? "soft" : "solid"}>
                  <a href={`/${locale}/texts/`}>
                    <BookOpen />
                    {t.home.changeText}
                  </a>
                </Button>
              )}
              <Button size="4" variant="soft" onClick={startOver}>
                <RotateCcw />
                {t.practice.readAgain}
              </Button>
            </>
          ) : (
            <>
              <Button className="primary" size="4" onClick={() => setPlaying(!playing)}>
                {playing ? <Pause /> : <Play />}
                {playing ? t.practice.pause : t.practice.resume}
              </Button>
              <Button size="4" variant="soft" onClick={startOver}>
                <RotateCcw />
                {t.common.startOver}
              </Button>
            </>
          )}
        </div>
        {!finished && (
          <div className="row">
            <div className="group" role="group" aria-label={t.practice.speed}>
              <Text size="5">
                {t.practice.speed}: {data.speed}
              </Text>
              <Button
                size="4"
                variant="outline"
                disabled={data.speed <= SPEED.min}
                onClick={() => changeSpeed(-SPEED.step)}
              >
                <Minus />
                {t.practice.slower}
              </Button>
              <Button
                size="4"
                variant="outline"
                disabled={data.speed >= SPEED.max}
                onClick={() => changeSpeed(SPEED.step)}
              >
                <Plus />
                {t.practice.faster}
              </Button>
            </div>
            <div className="group" role="group" aria-label={t.practice.size}>
              <Text size="5">{t.practice.size}</Text>
              <Button
                size="4"
                variant="outline"
                disabled={data.size <= SIZE.min}
                onClick={() => changeSize(-SIZE.step)}
              >
                <Minus />
                {t.practice.smaller}
              </Button>
              <Button
                size="4"
                variant="outline"
                disabled={data.size >= SIZE.max}
                onClick={() => changeSize(SIZE.step)}
              >
                <Plus />
                {t.practice.larger}
              </Button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
