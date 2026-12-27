import { useState } from "react";
import { Button, Dialog, Flex, Heading, Text } from "@radix-ui/themes";
import { Download, X } from "lucide-react";
import { askToInstall, isIos, useInstalled } from "@/lib/install";
import { totalPractice, update, useData } from "@/lib/store";
import { useApp } from "./AppProvider";

/**
 * Offers the app at the top of the front page until it is hidden. It is there
 * from the start, not when the browser says it can install, because something
 * that appears late moves the buttons below it.
 */
export function InstallBanner() {
  const { t } = useApp();
  const data = useData();
  if (useInstalled() || data.installHidden) return null;
  return (
    <aside className="install-banner">
      <Text size="5">{t.install.offer}</Text>
      <div className="row">
        <InstallButton />
        <Button size="4" variant="outline" onClick={() => update(() => ({ installHidden: true }))}>
          <X />
          {t.install.hide}
        </Button>
      </div>
    </aside>
  );
}

export function InstallSection() {
  const { t } = useApp();
  if (useInstalled()) return null;
  return (
    <Flex direction="column" gap="3">
      <Heading as="h2" size="6">
        {t.install.title}
      </Heading>
      <Text size="5">{t.install.why}</Text>
      <div className="row">
        <InstallButton />
      </div>
    </Flex>
  );
}

/** Installs the app, or tells how where the browser leaves that to the reader. */
function InstallButton() {
  const { t } = useApp();
  const data = useData();
  const [explaining, setExplaining] = useState(false);
  const ios = isIos();
  const used = data.checks.length > 0 || data.texts.length > 0 || totalPractice(data) > 0;
  return (
    <>
      <Button size="4" variant="soft" onClick={() => setExplaining(!askToInstall())}>
        <Download />
        {t.install.button}
      </Button>
      <Dialog.Root open={explaining} onOpenChange={setExplaining}>
        <Dialog.Content maxWidth="32rem">
          <Dialog.Title size="7">{t.install.title}</Dialog.Title>
          <Dialog.Description size="5">{ios ? t.install.ios : t.install.menu}</Dialog.Description>
          {ios && used && (
            <Text as="p" size="5" mt="3">
              {t.install.iosData}
            </Text>
          )}
          <Flex mt="5">
            <Dialog.Close>
              <Button size="4">OK</Button>
            </Dialog.Close>
          </Flex>
        </Dialog.Content>
      </Dialog.Root>
    </>
  );
}
