import { Callout } from "@radix-ui/themes";
import { TriangleAlert } from "lucide-react";
import { useUnsaved } from "@/lib/store";
import { useApp } from "./AppProvider";

/** Says so when the browser refuses to store anything. */
export function SaveWarning() {
  const { t } = useApp();
  if (!useUnsaved()) return null;
  return (
    <Callout.Root size="2" color="red" highContrast role="alert">
      <Callout.Icon>
        <TriangleAlert />
      </Callout.Icon>
      <Callout.Text size="4">{t.common.notSaved}</Callout.Text>
    </Callout.Root>
  );
}
