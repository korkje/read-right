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

  const sections = [
    [t.about.methodTitle, t.about.method],
    [t.about.evidenceTitle, t.about.evidence],
    [t.about.limitsTitle, t.about.limits],
    [t.about.privacyTitle, t.about.privacy],
    [t.about.creditTitle, t.about.credit, "credit"],
  ];
  return (
    <Screen title={t.about.title}>
      {() => (
        <>
          {sections.map(([title, text, id]) => (
            <Flex key={title} id={id} direction="column" gap="2">
              <Heading as="h2" size="6">
                {title}
              </Heading>
              <Text size="5">{text}</Text>
            </Flex>
          ))}
          <Text size="4" lang="en">
            Woodhead ZVJ, Ong Y-H, Leff AP.{" "}
            <Link href="https://discovery.ucl.ac.uk/id/eprint/1514493/" target="_blank" rel="noreferrer">
              Web-based therapy for hemianopic alexia is syndrome-specific
            </Link>
            . University College London.
          </Text>
          <Flex direction="column" gap="2">
            <Heading as="h2" size="6">
              {t.about.contactTitle}
            </Heading>
            <Text size="5">{t.about.contact}</Text>
            <Text size="5">
              <Link href={`https://${REPOSITORY}`} target="_blank" rel="noreferrer">
                {REPOSITORY}
              </Link>
            </Text>
          </Flex>
        </>
      )}
    </Screen>
  );
}
