import { useEffect, useEffectEvent, useState } from "react";

/** Counts 3, 2, 1 from when it appears. */
export function Countdown({ onDone }: { onDone: () => void }) {
  const [count, setCount] = useState(3);
  const done = useEffectEvent(onDone);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (count > 1) setCount(count - 1);
      else done();
    }, 1000);
    return () => clearTimeout(timer);
  }, [count]);

  return <span className="countdown">{count}</span>;
}
