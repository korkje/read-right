import { useRef, useState } from "react";
import { AlertDialog, Button, Flex, Heading, Text } from "@radix-ui/themes";
import { Download, FolderOpen, Trash2 } from "lucide-react";
import { backupName, fromBackup, toBackup } from "@/lib/backup";
import { isIos } from "@/lib/install";
import { clearAll, hasUsed, updateIfSaved, useData } from "@/lib/store";
import { useApp } from "./AppProvider";

type Copy = NonNullable<ReturnType<typeof fromBackup>>;

export function YourData() {
  const { t } = useApp();
  const data = useData();
  const input = useRef<HTMLInputElement>(null);
  /** A copy that waits for a yes, since it replaces what is here. */
  const [waiting, setWaiting] = useState<Copy | null>(null);
  const [message, setMessage] = useState("");

  const restore = (copy: Copy) => {
    setMessage(updateIfSaved(() => copy) ? t.settings.restored : t.common.notSaved);
  };

  const open = async (file: File) => {
    setMessage("");
    const copy = fromBackup(await file.text().catch(() => ""));
    if (!copy) setMessage(t.settings.restoreInvalid);
    else if (hasUsed(data)) setWaiting(copy);
    else restore(copy);
  };

  return (
    <Flex direction="column" gap="3">
      <Heading as="h2" size="5">
        {t.settings.data}
      </Heading>
      <Text size="4">{t.about.privacy}</Text>
      <div className="row">
        <Button size="4" variant="soft" onClick={() => saveFile(backupName(), toBackup(data))}>
          <Download />
          {t.settings.backup}
        </Button>
        <Button size="4" variant="soft" onClick={() => input.current!.click()}>
          <FolderOpen />
          {t.settings.restore}
        </Button>
        <Confirm
          title={t.settings.delete}
          explain={t.settings.deleteExplain}
          yes={t.settings.deleteConfirm}
          onYes={() => {
            setMessage("");
            clearAll();
          }}
        >
          <Button size="4" variant="outline" color="red">
            <Trash2 />
            {t.settings.delete}
          </Button>
        </Confirm>
      </div>
      <input
        ref={input}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(event) => {
          const file = event.target.files?.[0];
          // So that choosing the same file again counts as a change.
          event.target.value = "";
          if (file) void open(file);
        }}
      />
      <Text size="4" role="status">
        {message}
      </Text>
      <Confirm
        title={t.settings.restore}
        explain={t.settings.restoreExplain}
        yes={t.settings.restoreConfirm}
        onYes={() => waiting && restore(waiting)}
        open={waiting !== null}
        onOpenChange={(isOpen) => !isOpen && setWaiting(null)}
      />
    </Flex>
  );
}

type ConfirmProps = {
  title: string;
  explain: string;
  yes: string;
  onYes: () => void;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
};

/** A question before something that can't be undone. */
function Confirm({ title, explain, yes, onYes, open, onOpenChange, children }: ConfirmProps) {
  const { t } = useApp();
  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      {children && <AlertDialog.Trigger>{children}</AlertDialog.Trigger>}
      <AlertDialog.Content maxWidth="32rem">
        <AlertDialog.Title size="6">{title}</AlertDialog.Title>
        <AlertDialog.Description size="4">{explain}</AlertDialog.Description>
        <Flex gap="3" mt="5" wrap="wrap">
          <AlertDialog.Cancel>
            <Button size="4" variant="soft">
              {t.settings.cancel}
            </Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action>
            <Button size="4" color="red" onClick={onYes}>
              {yes}
            </Button>
          </AlertDialog.Action>
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}

function saveFile(name: string, content: string): void {
  const file = new File([content], name, { type: "application/json" });
  // An installed app on an iPhone has no downloads, but can share to Files.
  if (isIos() && navigator.canShare?.({ files: [file] })) {
    navigator.share({ files: [file] }).catch(() => {
      // Closed without choosing where to.
    });
    return;
  }
  const url = URL.createObjectURL(file);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
