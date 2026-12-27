import { Button, Flex, Heading, Text } from "@radix-ui/themes";
import { Download, X } from "lucide-react";
import { install, useInstallWay } from "@/lib/install";
import { totalPractice, useData } from "@/lib/store";
import { useApp } from "./AppProvider";

/** How to install the app. With `onHide`, only where that takes little effort. */
export function Install({ onHide }: { onHide?: () => void }) {
  const { t } = useApp();
  const data = useData();
  const way = useInstallWay();
  if (way === "installed" || (onHide && way === "menu")) return null;
  const used = data.checks.length > 0 || data.texts.length > 0 || totalPractice(data) > 0;
  return (
    <Flex direction="column" gap="3">
      <Heading as="h2" size="6">
        {t.install.title}
      </Heading>
      <Text size="5">{t.install.why}</Text>
      {way !== "button" && <Text size="5">{t.install[way]}</Text>}
      {way === "ios" && used && <Text size="5">{t.install.iosData}</Text>}
      {(way === "button" || onHide) && (
        <div className="row">
          {way === "button" && (
            <Button size="4" variant="soft" onClick={install}>
              <Download />
              {t.install.button}
            </Button>
          )}
          {onHide && (
            <Button size="4" variant="outline" onClick={onHide}>
              <X />
              {t.install.hide}
            </Button>
          )}
        </div>
      )}
    </Flex>
  );
}
