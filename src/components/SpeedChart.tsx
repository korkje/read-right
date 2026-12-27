import { useRef, useState } from "react";
import { Text } from "@radix-ui/themes";
import { axisTicks, fraction } from "@/lib/chart";
import { fill } from "@/lib/i18n";
import type { Check } from "@/lib/store";
import { useApp } from "./AppProvider";

/**
 * Reading speed over time, for two or more tests. The chosen test is written
 * out above the chart, always in the same place, instead of in a small tooltip.
 */
export function SpeedChart({ checks }: { checks: Check[] }) {
  const { locale, t } = useApp();
  const [chosenAt, setChosenAt] = useState<number | null>(null);
  const plot = useRef<HTMLDivElement>(null);
  const first = checks[0];
  const last = checks.at(-1)!;
  const chosen = checks.find((check) => check.at === chosenAt) ?? last;

  const ticks = axisTicks(checks.map((check) => check.wpm));
  const left = (check: Check) => fraction(check.at, first.at, last.at) * 100;
  const top = (wpm: number) => (1 - fraction(wpm, ticks[0], ticks.at(-1)!)) * 100;

  const sameYear = new Date(first.at).getFullYear() === new Date(last.at).getFullYear();
  const full = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  const short = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    ...(!sameYear && { year: "2-digit" }),
  });

  const choose = (event: React.PointerEvent<HTMLDivElement>) => {
    const box = plot.current!.getBoundingClientRect();
    const at = ((event.clientX - box.left) / box.width) * 100;
    const nearest = checks.reduce((best, check) =>
      Math.abs(left(check) - at) < Math.abs(left(best) - at) ? check : best,
    );
    setChosenAt(nearest.at);
  };

  // The number goes on the side of the point that the line doesn't use.
  const label = (check: Check, neighbour: Check) => (
    <span
      className={check.wpm >= neighbour.wpm ? "chart-value above" : "chart-value below"}
      style={{ left: `${left(check)}%`, top: `${top(check.wpm)}%` }}
    >
      {check.wpm}
    </span>
  );

  return (
    <div>
      <Text as="p" size="5" className="chart-chosen">
        {full.format(chosen.at)}: <strong>{fill(t.common.wpm, { n: chosen.wpm })}</strong>
      </Text>
      {/* The table below the chart has the same numbers. */}
      <div className="chart" aria-hidden onPointerDown={choose} onPointerMove={choose}>
        {ticks.map((tick) => (
          <div key={tick} className="chart-grid" style={{ top: `${top(tick)}%` }}>
            <span>{tick}</span>
          </div>
        ))}
        <div className="chart-plot" ref={plot}>
          <div className="chart-cross" style={{ left: `${left(chosen)}%` }} />
          <svg viewBox="0 0 100 100" preserveAspectRatio="none">
            <polyline points={checks.map((c) => `${left(c)},${top(c.wpm)}`).join(" ")} />
          </svg>
          {checks.map((check) => (
            <div
              key={check.at}
              className={check === chosen ? "chart-point chosen" : "chart-point"}
              style={{ left: `${left(check)}%`, top: `${top(check.wpm)}%` }}
            />
          ))}
          {label(first, checks[1])}
          {label(last, checks.at(-2)!)}
        </div>
      </div>
      <div className="chart-dates" aria-hidden>
        <span>{short.format(first.at)}</span>
        <span>{short.format(last.at)}</span>
      </div>
    </div>
  );
}
