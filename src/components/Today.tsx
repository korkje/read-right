import { Progress, Text } from "@radix-ui/themes";
import { fill } from "@/lib/i18n";
import { DAILY_GOAL_MS, type Data, dayKey } from "@/lib/store";
import { useApp } from "./AppProvider";

/** Today's practice, as words and as a bar that fills towards the daily goal. */
export function Today({ data }: { data: Data }) {
  const { t } = useApp();
  const ms = data.days[dayKey()] ?? 0;
  const text =
    ms >= DAILY_GOAL_MS ? t.practice.doneToday : fill(t.home.today, { n: Math.floor(ms / 60_000) });
  return (
    <div className="today">
      <Text size="5">{text}</Text>
      <Progress
        size="3"
        value={Math.min(ms, DAILY_GOAL_MS)}
        max={DAILY_GOAL_MS}
        aria-label={text}
      />
    </div>
  );
}
