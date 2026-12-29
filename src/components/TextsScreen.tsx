import { useEffect, useRef, useState } from "react";
import {
  AlertDialog,
  Button,
  Card,
  Flex,
  Heading,
  Text,
  TextArea,
  TextField,
} from "@radix-ui/themes";
import { BookOpen, Check, Plus, Search, Sparkles, Trash2 } from "lucide-react";
import { fill } from "@/lib/i18n";
import { type Data, type SavedText, update, updateIfSaved } from "@/lib/store";
import { readingMinutes, splitWords } from "@/lib/text";
import { fetchArticle, fetchFresh, searchWikipedia, type WikiHit } from "@/lib/wikipedia";
import { builtInTexts, useApp } from "./AppProvider";
import { Screen } from "./Screen";

type WikiState = "idle" | "busy" | "empty" | "error";

export function TextsScreen() {
  const app = useApp();
  const { locale, t } = app;
  // The one page that is reached from two others.
  const practice = `/${locale}/practice/`;
  const back = document.referrer === location.origin + practice ? practice : undefined;
  const [term, setTerm] = useState("");
  const [hits, setHits] = useState<WikiHit[]>([]);
  const [wiki, setWiki] = useState<WikiState>("idle");
  const [fresh, setFresh] = useState<"idle" | "busy" | "error">("idle");
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [full, setFull] = useState(false);
  const results = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hits.length > 0) results.current?.scrollIntoView({ block: "center" });
  }, [hits]);

  const choose = (id: string) => {
    update(() => ({ currentId: id }));
    window.location.assign(practice);
  };

  const add = (text: SavedText) => {
    const saved = updateIfSaved((d) => ({
      texts: [
        text,
        ...d.texts.filter(
          (other) =>
            other.id !== text.id && !(text.fresh && other.fresh && d.finished.includes(other.id)),
        ),
      ],
    }));
    setFull(!saved);
    if (saved) choose(text.id);
  };

  const remove = (id: string) =>
    update((d) => {
      const positions = { ...d.positions };
      delete positions[id];
      return {
        texts: d.texts.filter((text) => text.id !== id),
        positions,
        finished: d.finished.filter((other) => other !== id),
      };
    });

  const surprise = async (data: Data) => {
    setFresh("busy");
    try {
      add(await fetchFresh(locale, [...data.finished, ...data.texts.map((text) => text.id)]));
      setFresh("idle");
    } catch {
      setFresh("error");
    }
  };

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
    <Screen title={t.texts.title} back={back}>
      {(data) => (
        <>
          <Flex direction="column" gap="5">
            {full && (
              <Text size="4" color="red" role="alert">
                {t.texts.full}
              </Text>
            )}
            <Flex direction="column" gap="3" className="block">
              <Button size="3" disabled={fresh === "busy"} onClick={() => surprise(data)}>
                <Sparkles />
                {t.texts.fresh}
              </Button>
              <Text size="4" role="status">
                {fresh === "idle" && t.texts.freshHint}
                {fresh === "busy" && t.texts.searching}
                {fresh === "error" && t.texts.error}
              </Text>
            </Flex>
          </Flex>

          {data.texts.length > 0 && (
            <Flex direction="column" gap="3">
              <Heading as="h2" size="5">
                {t.texts.yours}
              </Heading>
              {data.texts.map((text) => (
                <div key={text.id} className="own-text">
                  <TextCard text={text} data={data} onChoose={() => choose(text.id)} />
                  <RemoveButton title={text.title} onRemove={() => remove(text.id)} />
                </div>
              ))}
            </Flex>
          )}

          <Flex direction="column" gap="3">
            <Heading as="h2" size="5">
              {t.texts.stories}
            </Heading>
            {builtInTexts(app).map((text) => (
              <TextCard key={text.id} text={text} data={data} onChoose={() => choose(text.id)} />
            ))}
          </Flex>

          <Flex direction="column" gap="3">
            <Heading as="h2" size="5">
              {t.texts.wikiTitle}
            </Heading>
            <div className="row">
              {t.texts.topics.map((topic) => (
                <Button key={topic} size="3" variant="soft" onClick={() => search(topic)}>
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
                <Text as="label" size="4" htmlFor="wiki-term">
                  {t.texts.wikiLabel}
                </Text>
                <TextField.Root
                  id="wiki-term"
                  size="3"
                  value={term}
                  onChange={(event) => setTerm(event.target.value)}
                />
                <div className="row">
                  <Button size="3" type="submit" disabled={wiki === "busy"}>
                    <Search />
                    {t.texts.search}
                  </Button>
                </div>
              </Flex>
            </form>
            <Text size="4" role="status">
              {wiki === "busy" && t.texts.searching}
              {wiki === "empty" && t.texts.noResults}
              {wiki === "error" && t.texts.error}
            </Text>
            <Flex ref={results} direction="column" gap="2" className="block">
              {hits.map((hit) => (
                <Button
                  key={hit.pageid}
                  size="3"
                  variant="outline"
                  disabled={wiki === "busy"}
                  onClick={() => open(hit)}
                >
                  {hit.title}
                </Button>
              ))}
            </Flex>
          </Flex>

          {adding ? (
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
                <Heading as="h2" size="5">
                  {t.texts.ownTitle}
                </Heading>
                <Text as="label" size="4" htmlFor="own-name">
                  {t.texts.ownName}
                </Text>
                <TextField.Root
                  id="own-name"
                  autoFocus
                  size="3"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                />
                <Text as="label" size="4" htmlFor="own-text">
                  {t.texts.ownText}
                </Text>
                <TextArea
                  id="own-text"
                  size="3"
                  rows={6}
                  value={body}
                  onChange={(event) => setBody(event.target.value)}
                />
                <div className="row">
                  <Button size="3" type="submit" disabled={!body.trim()}>
                    <BookOpen />
                    {t.texts.ownSave}
                  </Button>
                </div>
              </Flex>
            </form>
          ) : (
            <div className="row">
              <Button size="3" variant="soft" onClick={() => setAdding(true)}>
                <Plus />
                {t.texts.ownTitle}
              </Button>
            </div>
          )}
        </>
      )}
    </Screen>
  );
}

type TextCardProps = { text: SavedText; data: Data; onChoose: () => void };

/** The whole card is the button. What matters is at the left, where it is easiest to see. */
function TextCard({ text, data, onChoose }: TextCardProps) {
  const { t } = useApp();
  const finished = data.finished.includes(text.id);
  const position = data.positions[text.id] ?? 0;
  const minutes = readingMinutes(text.text, data.speed);
  return (
    <Card asChild size="2" className="text-card">
      <button type="button" onClick={onChoose}>
        <span className={finished ? "text-icon finished" : "text-icon"}>
          {finished ? <Check aria-hidden /> : <BookOpen aria-hidden />}
        </span>
        <span className="text-about">
          <Text size="5" weight="medium">
            {text.title}
          </Text>
          <Text size="4" color="gray">
            {fill(t.common.minutes, { n: minutes })}
            {position > 0 ? ` · ${t.practice.resume}` : finished && ` · ${t.texts.done}`}
          </Text>
          {position > 0 && (
            <span className="text-progress" aria-hidden>
              <span style={{ width: `${(100 * position) / splitWords(text.text).length}%` }} />
            </span>
          )}
        </span>
      </button>
    </Card>
  );
}

/** Asks first: a text someone pasted in can't be brought back. */
function RemoveButton({ title, onRemove }: { title: string; onRemove: () => void }) {
  const { t } = useApp();
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger>
        <Button size="3" variant="outline" color="gray">
          <Trash2 />
          {t.texts.remove}
        </Button>
      </AlertDialog.Trigger>
      <AlertDialog.Content maxWidth="32rem" aria-describedby={undefined}>
        <AlertDialog.Title size="6">
          {t.texts.remove}: {title}
        </AlertDialog.Title>
        <Flex gap="3" mt="5" wrap="wrap">
          <AlertDialog.Cancel>
            <Button size="3" variant="soft">
              {t.settings.cancel}
            </Button>
          </AlertDialog.Cancel>
          <AlertDialog.Action>
            <Button size="3" color="red" onClick={onRemove}>
              <Trash2 />
              {t.texts.remove}
            </Button>
          </AlertDialog.Action>
        </Flex>
      </AlertDialog.Content>
    </AlertDialog.Root>
  );
}
