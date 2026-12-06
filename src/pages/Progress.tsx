import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { useSearchParams } from "react-router";
import { ItemTile, TILE_STATES } from "@/components/learn/ItemTile";
import { ProgressMeter } from "@/components/learn/ProgressMeter";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import course from "@/content/course";
import { GRAMMAR_INDEX, GRAMMAR_LEVELS } from "@/content/grammar";
import kana from "@/content/kana-course";
import {
  COURSE_LEVELS,
  courseLevelOfWord,
  useAllLevels,
} from "@/content/levels";
import { JLPT_LEVELS, type JlptLevel } from "@/content/types";
import { counts } from "@/learn/counts";
import { grammarCounts, grammarId } from "@/learn/grammar";
import { kanaId, kanjiId, wordId } from "@/learn/questions";
import { FILL_LEVELS, fillLevel, itemState } from "@/learn/schedule";
import { FORMS, formId, formsLearned } from "@/learn/verbs";
import type {
  ItemProgress,
  Progress as ProgressDoc,
} from "@/lib/progress/types";
import { useProgress } from "@/lib/progress/useProgress";

const STATES = {
  new: { ...TILE_STATES.new, means: "not learned yet", sample: 0 },
  learning: {
    ...TILE_STATES.learning,
    means: "fills up as you get it right in reviews",
    sample: 2,
  },
  known: {
    ...TILE_STATES.known,
    means: "comes back now and then, every 3 weeks or more",
    sample: FILL_LEVELS,
  },
} as const;

interface Tile {
  key: string;
  text: string;
  /** Read out with the text and its state: a word's reading and meaning, a form's name. */
  about?: string;
  item: ItemProgress | undefined;
}

/** Tiles in teaching order. Square for one character, a pill for anything longer. */
function Tiles({
  name,
  tiles,
  square = false,
}: {
  name: string;
  tiles: Tile[];
  square?: boolean;
}) {
  return (
    <ul
      aria-label={name}
      className={
        square
          ? "grid grid-cols-[repeat(auto-fill,minmax(3rem,1fr))] gap-2"
          : "flex flex-wrap gap-2"
      }
    >
      {tiles.map((t) => {
        const state = STATES[itemState(t.item)].label;
        return (
          <li key={t.key}>
            <ItemTile
              text={t.text}
              level={fillLevel(t.item)}
              label={[t.text, t.about, state].filter(Boolean).join(", ")}
              className={
                square
                  ? `aspect-square ${[...t.text].length > 1 ? "text-lg" : "text-2xl"}`
                  : "h-11 min-w-11 px-3 text-lg whitespace-nowrap"
              }
            />
          </li>
        );
      })}
    </ul>
  );
}

/**
 * A small ⓘ that opens a sheet explaining a term, the same way the info buttons on the
 * learn cards do: a beginner needs it once, everyone else never.
 */
function Explain({
  label,
  title,
  description,
  children,
}: {
  label: string;
  title: string;
  description: ReactNode;
  children?: ReactNode;
}) {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={label}
          className="relative -my-1 rounded-full text-muted-foreground after:absolute after:-inset-1.5 hover:bg-transparent hover:text-foreground"
        >
          <Info className="size-[18px]" strokeWidth={2} aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent
        side="bottom"
        showCloseButton={false}
        className="gap-3 px-6 pt-6 pb-7 text-[15px] leading-relaxed"
      >
        <SheetTitle className="text-[19px]">{title}</SheetTitle>
        <SheetDescription className="text-[15px] text-foreground">
          {description}
        </SheetDescription>
        {children}
        <SheetClose asChild>
          <Button className="mt-2 h-12 w-full rounded-full text-[15px] font-bold">
            Got it
          </Button>
        </SheetClose>
      </SheetContent>
    </Sheet>
  );
}

const jp = (t: string) => (
  <span lang="ja" className="font-jp">
    {t}
  </span>
);

const KanjiHelp = () => (
  <Explain
    label="What are kanji?"
    title="Kanji"
    description={
      <>
        Single characters that carry a meaning, like {jp("日")} (sun, day) or{" "}
        {jp("本")} (book, origin).
      </>
    }
  >
    <p>
      Each kanji has one or more readings, and kanji join together to make
      words.
    </p>
  </Explain>
);

const WordsHelp = () => (
  <Explain
    label="What are words?"
    title="Words"
    description={
      <>
        What kanji build: one or more kanji, often with kana, like {jp("日本")}{" "}
        (Japan) or {jp("食べる")} (to eat).
      </>
    }
  >
    <p>
      Some you learn on a kanji's card, and they count once that kanji is
      learned. The rest get lessons of their own.
    </p>
  </Explain>
);

/** Every word a level teaches: its own word lessons, then the words learned on its kanji's cards. */
function wordTiles(level: JlptLevel, progress: ProgressDoc): Tile[] {
  const own = course.words
    .filter((w) => courseLevelOfWord(w) === level)
    .map((w) => ({
      key: w.id,
      text: w.word,
      about: `${w.reading}, ${w.meaning}`,
      item: progress.items[wordId(w.id)],
    }));
  const levelKanji = new Set(
    course.kanji.filter((k) => k.level === level).map((k) => k.char),
  );
  const onCards = Object.entries(course.covered)
    .filter(([, char]) => levelKanji.has(char))
    .map(([id, char]) => {
      const w = course.coveredWords[id];
      return {
        key: id,
        text: w?.word ?? char,
        about: w && `${w.reading}, ${w.meaning}`,
        item: progress.items[kanjiId(char)],
      };
    });
  return [...own, ...onCards];
}

const sectionHeading = "text-2xl font-extrabold tracking-[-0.01em]";
const subHeading = "flex items-center gap-1 text-base font-extrabold";

/** Each level shows its kanji or its words. */
type Part = "kanji" | "words";

type Show = "all" | "kana" | JlptLevel | "verbs" | "grammar";

/**
 * How far through kana, each level's kanji and words, verb forms and grammar the learner is.
 * A menu at the top shows one area at a time. Shows what is learned, never what is owed.
 */
export default function Progress() {
  const { progress } = useProgress();
  // Every level is shown; N4 and N3 join once they load.
  useAllLevels(true);
  const [params, setParams] = useSearchParams();
  const kanaCount = counts(course, progress);
  const start = progress.settings.startLevel;
  const showKana = start === "kana" || kanaCount.kanaLearned > 0;
  const script = (s: string) =>
    kana
      .filter((k) => k.script === s)
      .map((k) => ({
        key: k.char,
        text: k.char,
        item: progress.items[kanaId(k.char)],
      }));
  const from = start && start !== "kana" ? JLPT_LEVELS.indexOf(start) : 0;
  const levels = COURSE_LEVELS.filter((l) =>
    course.kanji.some((k) => k.level === l),
  );
  const showVerbs =
    start !== "kana" ||
    Object.keys(progress.items).some((id) => id.startsWith("form:"));
  const showGrammar =
    start !== "kana" ||
    Object.keys(progress.items).some((id) => id.startsWith("grammar:"));

  const menu: { value: Show; label: string }[] = [
    { value: "all", label: "All" },
    ...(showKana ? [{ value: "kana" as const, label: "Kana" }] : []),
    ...levels.map((l) => ({ value: l, label: l })),
    ...(showVerbs ? [{ value: "verbs" as const, label: "Verb forms" }] : []),
    ...(showGrammar ? [{ value: "grammar" as const, label: "Grammar" }] : []),
  ];
  const asked = params.get("show") as Show | null;
  const show: Show =
    asked && menu.some((m) => m.value === asked) ? asked : "all";
  const shows = (s: Show) => show === "all" || show === s;
  const part: Part = params.get("part") === "words" ? "words" : "kanji";
  const pickPart = (v: Part) =>
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (v === "words") next.set("part", "words");
        else next.delete("part");
        return next;
      },
      { replace: true },
    );
  const pick = (v: string) => {
    // Back to the top of the page, so the chosen area starts in view.
    if (window.scrollY > 0) {
      const calm = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      window.scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
    }
    setParams(
      (p) => {
        const next = new URLSearchParams(p);
        if (!v || v === "all") next.delete("show");
        else next.set("show", v);
        return next;
      },
      { replace: true },
    );
  };

  return (
    <main className="mx-auto flex w-full max-w-[720px] flex-col gap-6 px-4 pb-8 sm:px-6">
      <h1 className="text-[32px] leading-tight font-extrabold tracking-[-0.02em]">
        Progress
      </h1>
      {/* Stays in view while scrolling, so another area is always one tap away. */}
      <nav
        aria-label="Show"
        className="sticky top-0 z-10 -mx-4 -mt-3 flex flex-col gap-1.5 bg-background/90 px-4 py-2 backdrop-blur sm:-mx-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6"
      >
        <ToggleGroup
          type="single"
          size="sm"
          spacing={1}
          value={show}
          onValueChange={pick}
          className="w-full flex-wrap sm:w-auto"
        >
          {menu.map((m) => (
            <ToggleGroupItem key={m.value} value={m.value} className="px-2.5">
              {m.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
        {/* The key to the tiles, always in view, quieter than the menu above it. */}
        <div className="flex shrink-0 items-center gap-x-2 text-xs text-muted-foreground">
          <ul
            aria-label="What the tiles mean"
            className="flex flex-wrap items-center gap-x-3 gap-y-1"
          >
            {Object.values(STATES).map((s) => (
              <li key={s.label} className="flex items-center gap-1.5">
                {/* A sample tile, drawn exactly like the ones below. */}
                <span aria-hidden="true" className="shrink-0">
                  <ItemTile
                    text=""
                    level={s.sample}
                    className="size-3 rounded-[4px]"
                  />
                </span>
                <span className="font-semibold">
                  {s.label[0].toUpperCase() + s.label.slice(1)}
                </span>
              </li>
            ))}
          </ul>
          <Explain
            label="What do the colours mean?"
            title="What the colours mean"
            description="Each tile shows how well you know a kana, kanji, word, form or pattern."
          >
            <ul className="grid gap-3">
              {Object.values(STATES).map((s) => (
                <li key={s.label} className="flex items-center gap-3">
                  <span aria-hidden="true" className="shrink-0">
                    <ItemTile
                      text="字"
                      level={s.sample}
                      className="size-10 text-lg"
                    />
                  </span>
                  <span>
                    <span className="block font-bold">
                      {s.label[0].toUpperCase() + s.label.slice(1)}
                    </span>
                    <span className="block text-muted-foreground">
                      {s.means}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </Explain>
        </div>
      </nav>

      {/* A new key per choice lets the area rise in gently. */}
      <div key={show} className="flex animate-rise flex-col gap-10">
        {showKana && shows("kana") && (
          <section
            aria-labelledby="progress-kana"
            className="flex flex-col gap-4"
          >
            <h2 id="progress-kana" className={sectionHeading}>
              Kana
            </h2>
            <ProgressMeter
              done={kanaCount.kanaLearned}
              total={kanaCount.kanaTotal}
              text="kana learned"
            />
            <h3 className={subHeading}>Hiragana</h3>
            <Tiles name="Hiragana" tiles={script("hiragana")} square />
            <h3 className={subHeading}>Katakana</h3>
            <Tiles name="Katakana" tiles={script("katakana")} square />
          </section>
        )}

        {levels.filter(shows).map((level) => {
          const c = counts(course, progress, level);
          const skipped = JLPT_LEVELS.indexOf(level) < from;
          const kanjiTiles = course.kanji
            .filter((k) => k.level === level)
            .map((k) => ({
              key: k.char,
              text: k.char,
              item: progress.items[kanjiId(k.char)],
            }));
          return (
            <section
              key={level}
              aria-labelledby={`progress-${level}`}
              className="flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id={`progress-${level}`} className={sectionHeading}>
                  {level}
                </h2>
                {/* Kanji or words, one at a time, so neither is a long scroll past the other. */}
                <div className="flex items-center gap-1">
                  {part === "kanji" ? <KanjiHelp /> : <WordsHelp />}
                  <ToggleGroup
                    type="single"
                    variant="segment"
                    size="sm"
                    spacing={0.5}
                    value={part}
                    onValueChange={(v) => v && pickPart(v as Part)}
                    aria-label={`${level}: kanji or words`}
                    className="rounded-full bg-muted p-0.5"
                  >
                    <ToggleGroupItem value="kanji">Kanji</ToggleGroupItem>
                    <ToggleGroupItem value="words">Words</ToggleGroupItem>
                  </ToggleGroup>
                </div>
              </div>
              {skipped && part === "kanji" && (
                <p className="-mt-2 text-sm text-muted-foreground">
                  You started at {start}, so lessons treat these kanji as known.
                </p>
              )}
              {part === "kanji" ? (
                <div key="kanji" className="flex animate-rise flex-col gap-3">
                  <h3 className="sr-only">Kanji</h3>
                  <ProgressMeter
                    done={c.kanjiLearned}
                    total={c.kanjiTotal}
                    text={`${level} kanji learned`}
                  />
                  <Tiles name={`${level} kanji`} tiles={kanjiTiles} square />
                </div>
              ) : (
                <div key="words" className="flex animate-rise flex-col gap-3">
                  <h3 className="sr-only">Words</h3>
                  <ProgressMeter
                    done={c.wordsKnown}
                    total={c.wordsTotal}
                    text={`${level} words you can read`}
                  />
                  <Tiles
                    name={`${level} words`}
                    tiles={wordTiles(level, progress)}
                  />
                </div>
              )}
            </section>
          );
        })}

        {showVerbs && shows("verbs") && (
          <section
            aria-labelledby="progress-verbs"
            className="flex flex-col gap-4"
          >
            <h2 id="progress-verbs" className={sectionHeading}>
              Verb forms
            </h2>
            <ProgressMeter
              done={formsLearned(progress)}
              total={FORMS.length}
              text="verb forms learned"
            />
            <Tiles
              name="Verb forms"
              tiles={FORMS.map((f) => ({
                key: f.key,
                text: f.ending,
                about: f.name,
                item: progress.items[formId(f.key)],
              }))}
            />
          </section>
        )}

        {showGrammar && shows("grammar") && (
          <section
            aria-labelledby="progress-grammar"
            className="flex flex-col gap-4"
          >
            <h2 id="progress-grammar" className={sectionHeading}>
              Grammar
            </h2>
            {GRAMMAR_LEVELS.map((l) => {
              const g = grammarCounts(progress, l);
              return (
                <div key={l} className="flex flex-col gap-3">
                  <h3 className={subHeading}>{l}</h3>
                  <ProgressMeter
                    done={g.learned}
                    total={g.total}
                    text={`${l} grammar patterns learned`}
                  />
                  <Tiles
                    name={`${l} grammar`}
                    tiles={GRAMMAR_INDEX.filter((p) => p.level === l).map(
                      (p) => ({
                        key: p.id,
                        text: p.pattern,
                        item: progress.items[grammarId(p.id)],
                      }),
                    )}
                  />
                </div>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
