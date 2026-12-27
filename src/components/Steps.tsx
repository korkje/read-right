import { Flex, Text } from "@radix-ui/themes";

export function Steps({ steps }: { steps: string[] }) {
  return (
    <Flex asChild direction="column" gap="3">
      <ol style={{ margin: 0, paddingInlineStart: "2rem", fontSize: "1.5rem" }}>
        {steps.map((step) => (
          <li key={step}>
            <Text size="6">{step}</Text>
          </li>
        ))}
      </ol>
    </Flex>
  );
}
