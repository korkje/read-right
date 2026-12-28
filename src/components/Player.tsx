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
  Undo2,
} from "lucide-react";
import { fill } from "@/lib/i18n";
import { Scroller } from "@/lib/scroller";
import { checkReason, clamp, dayKey, SIZE, SPEED, update, useData } from "@/lib/store";
import { readingMinutes, scrollDistance, splitWords } from "@/lib/text";
import { useWakeLock } from "@/lib/wakeLock";
import { currentText, nextText, useApp } from "./AppProvider";
import { Countdown } from "./Countdown";
import { SaveWarning } from "./SaveWarning";
import { Today } from "./Today";

const SAVE_EVERY_MS = 5_000;
/** A longer gap than this between frames means the page wasn't really showing. */
const MAX_FRAME_MS = 100;
/** Time to reach full speed, so the eyes can catch up with the text. */
const RAMP_MS = 800;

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
  /** The text stands still until the countdown is over. */
  const [counting, setCounting] = useState(true);
  const [finished, setFinished] = useState(false);
  /** Where the reader was before starting over. */
  const [undoTo, setUndoTo] = useState<number | null>(null);

  useEffect(() => {
    pace.current = { speed: data.speed, size: data.size };
  }, [data.speed, data.size]);

  useEffect(() => {
    scroller.current = new Scroller(viewport.current!, track.current!, words);
    scroller.current.seek(startAt.current);
  }, [words]);

  useEffect(() => {
    scroller.current!.resize();
  }, [data.size]);

  useEffect(() => {
    if (!playing) return;
    const pauseWhenHidden = () => {
      if (document.hidden) setPlaying(false);
    };
    document.addEventListener("visibilitychange", pauseWhenHidden);
    return () => document.removeEventListener("visibilitychange", pauseWhenHidden);
  }, [playing]);

  useEffect(() => {
    if (!playing || counting) return;
    let frame = 0;
    let moved = 0;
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
      moved += ms;
      const { speed, size } = pace.current;
      const distance = scrollDistance(speed, size, ms) * Math.min(1, moved / RAMP_MS);
      if (!scroller.current!.advance(distance)) {
        // The cleanup below saves the time; the text starts over next time.
        update((d) => ({ finished: [...new Set([...d.finished, text.id])] }));
        setFinished(true);
        setUndoTo(null);
        setPlaying(false);
        return;
      }
      if (unsaved >= SAVE_EVERY_MS) save(scroller.current!.position);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);

    // Leaving the page doesn't run the cleanup below, so save here too.
    const saveOnLeave = () => save(scroller.current!.position);
    window.addEventListener("pagehide", saveOnLeave);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pagehide", saveOnLeave);
      const position = scroller.current!.position;
      save(position >= words.length ? 0 : position);
    };
  }, [playing, counting, text.id, words.length]);

  useWakeLock(playing);

  const toggle = () => {
    // Going on after a pause settles on the new place.
    if (!playing) setUndoTo(null);
    setPlaying(!playing);
  };

  const startOver = () => {
    if (!finished) setUndoTo(scroller.current!.position);
    scroller.current!.seek(0);
    update((d) => ({ positions: { ...d.positions, [text.id]: 0 } }));
    setFinished(false);
    setCounting(true);
    setPlaying(true);
  };

  const undo = (position: number) => {
    scroller.current!.seek(position);
    update((d) => ({ positions: { ...d.positions, [text.id]: position } }));
    setUndoTo(null);
  };

  const next = finished ? nextText(app, data, text.id) : undefined;
  const reason = checkReason(data, locale);
  // Saved every few seconds and at every pause.
  const position = data.positions[text.id] ?? 0;

  return (
    <main className="player">
      <div className="player-top">
        <Button asChild size="3" variant="soft">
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
        onClick={finished ? undefined : toggle}
      >
        {finished && (
          <Flex direction="column" align="center" gap="4" flexGrow="1" px="5">
            <Text size="7" align="center">
              {t.practice.finished}
            </Text>
            {next && !reason && (
              <Text size="5" align="center">
                {t.practice.next}: <strong>{next.title}</strong>
              </Text>
            )}
            {reason && (
              <>
                <Text size="5" align="center">
                  {t.home[reason]}
                </Text>
                <Button asChild size="3">
                  <a href={`/${locale}/check/`}>
                    <Timer />
                    {t.home.check}
                  </a>
                </Button>
              </>
            )}
          </Flex>
        )}
        {playing && counting && (
          <div className="player-count">
            <Countdown onDone={() => setCounting(false)} />
          </div>
        )}
        <div className="player-track" ref={track} hidden={finished} />
        {/* Not while the text moves: a number that changes draws the eyes away from it. */}
        {!playing && !finished && (
          <Text size="4" className="player-left">
            {fill(t.practice.left, {
              n: readingMinutes(words.slice(position).join(" "), data.speed),
            })}
          </Text>
        )}
      </div>
      <div className="player-controls">
        {!finished && (
          <div
            className="player-progress"
            aria-hidden
            style={{ width: `${(100 * position) / words.length}%` }}
          />
        )}
        <SaveWarning />
        <div className="row">
          {finished ? (
            <>
              {next ? (
                <Button
                  className="primary"
                  size="3"
                  variant={reason ? "soft" : "solid"}
                  onClick={() => update(() => ({ currentId: next.id }))}
                >
                  <ArrowRight />
                  {t.practice.next}
                </Button>
              ) : (
                <Button asChild className="primary" size="3" variant={reason ? "soft" : "solid"}>
                  <a href={`/${locale}/texts/`}>
                    <BookOpen />
                    {t.home.changeText}
                  </a>
                </Button>
              )}
              <Button size="3" variant="soft" onClick={startOver}>
                <RotateCcw />
                {t.practice.readAgain}
              </Button>
            </>
          ) : (
            <>
              <Button className="primary" size="3" onClick={toggle}>
                {playing ? <Pause /> : <Play />}
                {playing ? t.practice.pause : t.practice.resume}
              </Button>
              {undoTo !== null ? (
                <Button size="3" variant="soft" onClick={() => undo(undoTo)}>
                  <Undo2 />
                  {t.practice.undo}
                </Button>
              ) : (
                !playing && (
                  <Button size="3" variant="soft" onClick={startOver}>
                    <RotateCcw />
                    {t.common.startOver}
                  </Button>
                )
              )}
            </>
          )}
        </div>
        {!finished && (
          <div className="steppers">
            <Stepper
              label={t.practice.speed}
              value={data.speed}
              range={SPEED}
              less={t.practice.slower}
              more={t.practice.faster}
              onChange={(speed) => update(() => ({ speed }))}
            />
            <Stepper
              label={t.practice.size}
              value={data.size}
              range={SIZE}
              less={t.practice.smaller}
              more={t.practice.larger}
              onChange={(size) => update(() => ({ size }))}
            />
          </div>
        )}
      </div>
    </main>
  );
}

type StepperProps = {
  label: string;
  value: number;
  range: { min: number; max: number; step: number };
  less: string;
  more: string;
  onChange: (value: number) => void;
};

/** Two joined buttons that turn one setting down and up. */
function Stepper({ label, value, range, less, more, onChange }: StepperProps) {
  return (
    <div className="stepper" role="group" aria-label={label}>
      <Text size="4">
        {label}: <strong>{value}</strong>
      </Text>
      <div className="stepper-buttons">
        <Button
          size="3"
          variant="outline"
          disabled={value <= range.min}
          onClick={() => onChange(clamp(value - range.step, range))}
        >
          <Minus />
          {less}
        </Button>
        <Button
          size="3"
          variant="outline"
          disabled={value >= range.max}
          onClick={() => onChange(clamp(value + range.step, range))}
        >
          <Plus />
          {more}
        </Button>
      </div>
    </div>
  );
}
