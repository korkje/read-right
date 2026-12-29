import { Button, Flex, Heading } from "@radix-ui/themes";
import { ArrowLeft } from "lucide-react";
import { type Data, useData } from "@/lib/store";
import { useApp } from "./AppProvider";
import { SaveWarning } from "./SaveWarning";

type Props = {
  title?: string;
  /** Where the way back leads, if not to the front page. */
  back?: string;
  /** The sections of the page. What belongs together goes in one element. */
  children: (data: Data) => React.ReactNode;
};

/** A page: a way back, a title and the content. */
export function Screen({ title, back, children }: Props) {
  const { locale, t } = useApp();
  const data = useData();
  return (
    <main className="screen">
      <Flex direction="column" gap="5">
        {title && (
          <>
            <div className="row">
              <Button asChild size="3" variant="soft">
                <a href={back ?? `/${locale}/`}>
                  <ArrowLeft />
                  {t.common.back}
                </a>
              </Button>
            </div>
            <Heading as="h1" size="7">
              {title}
            </Heading>
          </>
        )}
        <SaveWarning />
        <Flex direction="column" gap="7">
          {children(data)}
        </Flex>
      </Flex>
    </main>
  );
}
