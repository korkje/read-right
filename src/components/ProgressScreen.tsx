import { Flex, Heading, Table, Text } from "@radix-ui/themes";
import { fill, LOCALE_NAMES } from "@/lib/i18n";
import { checksIn, totalPractice } from "@/lib/store";
import { useApp } from "./AppProvider";
import { Screen } from "./Screen";
import { SpeedChart } from "./SpeedChart";

export function ProgressScreen() {
  const { locale, t } = useApp();
  const date = new Intl.DateTimeFormat(locale, { dateStyle: "medium" });
  return (
    <Screen title={t.progress.title}>
      {(data) => {
        const languages = new Set(data.checks.map((check) => check.locale));
        const comparable = checksIn(data, locale);
        return (
          <>
            <Flex direction="column" gap="2">
              <Heading as="h2" size="6">
                {t.progress.total}
              </Heading>
              <Text size="8" weight="bold">
                {fill(t.common.minutes, { n: Math.floor(totalPractice(data) / 60_000) })}
              </Text>
            </Flex>
            <Flex direction="column" gap="2">
              <Heading as="h2" size="6">
                {t.progress.checks}
              </Heading>
              {comparable.length > 1 && <SpeedChart checks={comparable} />}
              {data.checks.length === 0 ? (
                <Text size="5">{t.progress.none}</Text>
              ) : (
                <Table.Root size="3">
                  <Table.Body>
                    {data.checks.toReversed().map((check) => (
                      <Table.Row key={check.at}>
                        <Table.RowHeaderCell>
                          <Text size="5">{date.format(check.at)}</Text>
                        </Table.RowHeaderCell>
                        <Table.Cell>
                          <Text as="div" size="5" weight="bold">
                            {fill(t.common.wpm, { n: check.wpm })}
                          </Text>
                          <Text as="div" size="4">
                            {fill(t.check.correct, { n: check.correct })}
                          </Text>
                        </Table.Cell>
                        {languages.size > 1 && (
                          <Table.Cell>
                            <Text size="4" lang={check.locale}>
                              {LOCALE_NAMES[check.locale]}
                            </Text>
                          </Table.Cell>
                        )}
                      </Table.Row>
                    ))}
                  </Table.Body>
                </Table.Root>
              )}
            </Flex>
          </>
        );
      }}
    </Screen>
  );
}
