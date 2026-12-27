import { useState } from "react";
import { Button, Card, Flex, Heading, Text, TextArea, TextField } from "@radix-ui/themes";
import { type SavedText, update } from "@/lib/store";
import { fetchArticle, searchWikipedia, type WikiHit } from "@/lib/wikipedia";
import { starterText, useApp } from "./AppProvider";
import { Screen } from "./Screen";

type WikiState = "idle" | "busy" | "empty" | "error";

export function TextsScreen() {
  const app = useApp();
  const { locale, t } = app;
  const [term, setTerm] = useState("");
  const [hits, setHits] = useState<WikiHit[]>([]);
  const [wiki, setWiki] = useState<WikiState>("idle");
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [full, setFull] = useState(false);

  const choose = (id: string) => {
    update(() => ({ currentId: id }));
    window.location.assign(`/${locale}/practice/`);
  };

  const add = (text: SavedText) => {
    const saved = update((d) => ({
      texts: [text, ...d.texts.filter((other) => other.id !== text.id)],
    }));
    setFull(!saved);
    if (saved) choose(text.id);
  };

  const remove = (id: string) =>
    update((d) => {
      const positions = { ...d.positions };
      delete positions[id];
      return { texts: d.texts.filter((text) => text.id !== id), positions };
    });

  const search = async (wanted: string) => {
    if (!wanted.trim()) return;
    setTerm(wanted);
    setHits([]);
    setWiki("busy");
    try {
      const found = await searchWikipedia(locale, wanted);
      setHits(found);
      setWiki(found.length > 0 ? "idle" : "empty");
    } catch {
      setWiki("error");
    }
  };

  const open = async (hit: WikiHit) => {
    setWiki("busy");
    try {
      const article = await fetchArticle(locale, hit);
      setWiki("idle");
      add(article);
    } catch {
      setWiki("error");
    }
  };

  return (
    <Screen title={t.texts.title}>
      {(data) => (
        <>
          {full && (
            <Text size="5" color="red" role="alert">
              {t.texts.full}
            </Text>
          )}
          <Flex direction="column" gap="3">
            <Heading as="h2" size="6">
              {t.texts.yours}
            </Heading>
            {[...data.texts, starterText(app)].map((text) => (
              <Card key={text.id} size="2">
                <Flex direction="column" gap="3">
                  <Text size="6">{text.title}</Text>
                  <div className="row">
                    <Button size="4" onClick={() => choose(text.id)}>
                      {t.texts.read}
                    </Button>
                    {!text.id.startsWith("starter-") && (
                      <Button size="4" variant="outline" color="gray" onClick={() => remove(text.id)}>
                        {t.texts.remove}
                      </Button>
                    )}
                  </div>
                </Flex>
              </Card>
            ))}
          </Flex>

          <Flex direction="column" gap="3">
            <Heading as="h2" size="6">
              {t.texts.wikiTitle}
            </Heading>
            <div className="row">
              {t.texts.topics.map((topic) => (
                <Button key={topic} size="4" variant="soft" onClick={() => search(topic)}>
                  {topic}
                </Button>
              ))}
            </div>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void search(term);
              }}
            >
              <Flex direction="column" gap="3">
                <Text as="label" size="5" htmlFor="wiki-term">
                  {t.texts.wikiLabel}
                </Text>
                <TextField.Root
                  id="wiki-term"
                  size="3"
                  style={{ height: "3.5rem", fontSize: "1.5rem" }}
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                />
                <div className="row">
                  <Button size="4" type="submit" disabled={wiki === "busy"}>
                    {t.texts.search}
                  </Button>
                </div>
              </Flex>
            </form>
            <Text size="5" role="status">
              {wiki === "busy" && t.texts.searching}
              {wiki === "empty" && t.texts.noResults}
              {wiki === "error" && t.texts.error}
            </Text>
            <Flex direction="column" gap="2" className="block">
              {hits.map((hit) => (
                <Button key={hit.pageid} size="4" variant="outline" disabled={wiki === "busy"} onClick={() => open(hit)}>
                  {hit.title}
                </Button>
              ))}
            </Flex>
          </Flex>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              const text = body.trim();
              if (!text) return;
              const title = name.trim() || text.split(/\s+/).slice(0, 5).join(" ");
              add({ id: `own-${Date.now()}`, title, text });
            }}
          >
            <Flex direction="column" gap="3">
              <Heading as="h2" size="6">
                {t.texts.ownTitle}
              </Heading>
              <Text as="label" size="5" htmlFor="own-name">
                {t.texts.ownName}
              </Text>
              <TextField.Root
                id="own-name"
                size="3"
                style={{ height: "3.5rem", fontSize: "1.5rem" }}
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <Text as="label" size="5" htmlFor="own-text">
                {t.texts.ownText}
              </Text>
              <TextArea
                id="own-text"
                size="3"
                rows={6}
                style={{ fontSize: "1.25rem" }}
                value={body}
                onChange={(event) => setBody(event.target.value)}
              />
              <div className="row">
                <Button size="4" type="submit" disabled={!body.trim()}>
                  {t.texts.ownSave}
                </Button>
              </div>
            </Flex>
          </form>
        </>
      )}
    </Screen>
  );
}
