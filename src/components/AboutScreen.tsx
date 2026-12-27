import { useEffect } from "react";
import { Flex, Heading, Link, Text } from "@radix-ui/themes";
import { useApp } from "./AppProvider";
import { Screen } from "./Screen";

const REPOSITORY = "github.com/korkje/read-right";

export function AboutScreen() {
  const { t } = useApp();

  // The browser looks for the section before the page has been drawn.
  useEffect(() => {
    if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);

  return (
    <Screen title={t.about.title}>
      {() => (
        <>
          <Section title={t.about.methodTitle}>
            <Text size="5">{t.about.method}</Text>
          </Section>
          <Section title={t.about.evidenceTitle} id="research">
            <Text size="5">{t.about.credit}</Text>
            <Text size="5">{t.about.evidence}</Text>
            <Text size="4" lang="en">
              Woodhead ZVJ, Ong Y-H, Leff AP.{" "}
              <Link href="https://discovery.ucl.ac.uk/id/eprint/1514493/" target="_blank" rel="noreferrer">
                Web-based therapy for hemianopic alexia is syndrome-specific
              </Link>
              . University College London.
            </Text>
          </Section>
          <Section title={t.about.limitsTitle}>
            <Text size="5">{t.about.limits}</Text>
          </Section>
          <Section title={t.about.privacyTitle}>
            <Text size="5">{t.about.privacy}</Text>
          </Section>
          <Section title={t.about.contactTitle}>
            <Text size="5">{t.about.contact}</Text>
            <Text size="5">
              <Link href={`https://${REPOSITORY}`} target="_blank" rel="noreferrer">
                {REPOSITORY}
              </Link>
            </Text>
          </Section>
        </>
      )}
    </Screen>
  );
}

type SectionProps = { title: string; id?: string; children: React.ReactNode };

function Section({ title, id, children }: SectionProps) {
  return (
    <Flex id={id} direction="column" gap="3">
      <Heading as="h2" size="6">
        {title}
      </Heading>
      {children}
    </Flex>
  );
}
