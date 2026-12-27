import { Button } from "@radix-ui/themes";
import { type Side, update } from "@/lib/store";
import { useApp } from "./AppProvider";

const SIDES: Side[] = ["left", "right", "none"];

export function SideChoice({ value }: { value: Side | null }) {
  const { t } = useApp();
  return (
    <div className="row">
      {SIDES.map((side) => (
        <Button
          key={side}
          size="4"
          variant={value === side ? "solid" : "soft"}
          aria-pressed={value === side}
          onClick={() => update(() => ({ side }))}
        >
          {t.side[side]}
        </Button>
      ))}
    </div>
  );
}
