import { ArrowLeftIcon } from "@radix-ui/react-icons";
import { Button, Flex, Heading } from "@radix-ui/themes";
import { type Data, useData } from "@/lib/store";
import { useApp } from "./AppProvider";

type Props = { title?: string; children: (data: Data) => React.ReactNode };

/** A page: a way back, a title and the content. */
export function Screen({ title, children }: Props) {
  const { locale, t } = useApp();
  const data = useData();
  return (
    <main className="screen" data-side={data.side ?? "none"}>
      <Flex direction="column" gap="5">
        {title && (
          <>
            <div className="row">
              <Button asChild size="4" variant="soft">
                <a href={`/${locale}/`}>
                  <ArrowLeftIcon width={24} height={24} /> {t.common.back}
                </a>
              </Button>
            </div>
            <Heading as="h1" size="8">
              {title}
            </Heading>
          </>
        )}
        {children(data)}
      </Flex>
    </main>
  );
}
