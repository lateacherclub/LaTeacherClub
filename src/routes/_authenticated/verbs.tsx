import { MembersOnly } from "@/components/MembersOnly";
import { useMemo, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Lightbulb, RotateCcw, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import {
  FIELD_LABELS,
  VERB_LEVELS,
  VERBS,
  hintFor,
  isCorrectAnswer,
  shuffle,
  type Verb,
  type VerbField,
  type VerbLevel,
} from "@/lib/verbs";
import { cn } from "@/lib/utils";
import { InstallVerbsApp } from "@/components/InstallVerbsApp";
import verbsLogo from "@/assets/learn-your-irregulars-logo.png.asset.json";

export const Route = createFileRoute("/_authenticated/verbs")({
  head: () => ({
    meta: [
      { title: "Learn Your Irregulars · English irregular verbs game" },
      {
        name: "description",
        content:
          "Practise English irregular verbs: infinitive, past simple, past participle and Spanish translation, by level, in practice or exam mode.",
      },
      { property: "og:title", content: "Learn Your Irregulars · La Teacher Club" },
      { property: "og:description", content: "English irregular verbs game by level, with the full verb list and translations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: () => (
    <MembersOnly>
      <VerbsPage />
    </MembersOnly>
  ),
});

type Mode = "practice" | "exam";
type Missing = VerbField | "random";
type Length = 10 | 20 | "all";
type Question = { verb: Verb; field: VerbField };
type Answer = Question & { given: string; correct: boolean };

const FIELDS: VerbField[] = ["infinitive", "past", "participle", "spanish"];

const pill = "rounded-full border border-primary px-4 py-2 text-sm font-bold transition-colors hover:bg-accent";
const pillOn = "bg-primary text-primary-foreground hover:bg-primary";

function Box({ tag, tone, children }: { tag: string; tone: string; children: React.ReactNode }) {
  return (
    <div className="relative rounded-3xl border border-primary bg-card p-5 pt-7">
      <span className={`absolute -top-3.5 left-5 rounded-full border border-primary px-3 py-0.5 font-serif text-xs uppercase tracking-wider ${tone}`}>
        {tag}
      </span>
      {children}
    </div>
  );
}

function VerbsPage() {
  const [tab, setTab] = useState<"game" | "list">("game");
  return (
    <div className="mx-auto max-w-5xl px-5 py-12">
      <div className="text-center">
        <img
          src={verbsLogo.url}
          alt="Learn Your Irregulars by La Teacher Club"
          className="mx-auto mb-4 h-36 w-36 rounded-full object-contain mix-blend-multiply [mask-image:radial-gradient(circle,#000_68%,transparent_72%)]"
        />
        <p className="font-serif italic text-muted-foreground">English irregular verbs game</p>
        <h1 className="text-5xl font-bold text-foreground sm:text-6xl">Learn Your Irregulars</h1>
        <p className="mx-auto mt-3 max-w-lg text-muted-foreground">
          Read the table, find the missing word and write it. Ready? Let&apos;s go!
        </p>
        <div className="mt-4">
          <InstallVerbsApp />
        </div>
        <div className="mt-6 inline-flex rounded-full border border-primary bg-card p-1">
          {(
            [
              ["game", "🎯 Play"],
              ["list", "📋 Verb list"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={cn("rounded-full px-5 py-2 text-sm font-bold", tab === id ? "bg-primary text-primary-foreground" : "text-foreground")}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-10">{tab === "game" ? <Game /> : <VerbList />}</div>
    </div>
  );
}

function Game() {
  const [mode, setMode] = useState<Mode>("practice");
  const [missing, setMissing] = useState<Missing>("random");
  const [level, setLevel] = useState<VerbLevel | "all">("yle");
  const [length, setLength] = useState<Length>(10);
  const [questions, setQuestions] = useState<Question[] | null>(null);

  const pool = useMemo(() => (level === "all" ? VERBS : VERBS.filter((v) => v.level === level)), [level]);

  function start() {
    const verbs = shuffle(pool);
    const picked = length === "all" ? verbs : verbs.slice(0, length);
    setQuestions(
      picked.map((verb) => ({
        verb,
        field: missing === "random" ? (FIELDS[Math.floor(Math.random() * FIELDS.length)] ?? "past") : missing,
      })),
    );
  }

  if (questions) return <Play key={questions.map((q) => q.verb.infinitive).join()} questions={questions} mode={mode} onExit={() => setQuestions(null)} onRestart={start} />;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="grid gap-8 md:grid-cols-2">
        <Box tag="1 · Game" tone="bg-tag-blue">
          <div className="grid gap-3">
            {(
              [
                ["practice", "🎯 Practice", "Hints and answers after every question."],
                ["exam", "📝 Exam Mode", "No help. Results at the end."],
              ] as const
            ).map(([id, title, text]) => (
              <button
                key={id}
                onClick={() => setMode(id)}
                className={cn("rounded-3xl border border-primary px-5 py-3 text-left transition-colors", mode === id ? "bg-primary text-primary-foreground" : "hover:bg-accent")}
              >
                <span className="block text-lg font-bold">{title}</span>
                <span className="block text-sm opacity-80">{text}</span>
              </button>
            ))}
          </div>
        </Box>
        <Box tag="2 · Missing column" tone="bg-tag-pink">
          <div className="flex flex-wrap gap-2">
            {FIELDS.map((f) => (
              <button key={f} onClick={() => setMissing(f)} className={cn(pill, missing === f && pillOn)}>
                {FIELD_LABELS[f]}
              </button>
            ))}
            <button onClick={() => setMissing("random")} className={cn(pill, missing === "random" && pillOn)}>
              🎲 Random
            </button>
          </div>
        </Box>
        <Box tag="3 · Level" tone="bg-tag-sage">
          <div className="flex flex-wrap gap-2">
            {VERB_LEVELS.map((l) => (
              <button key={l.id} onClick={() => setLevel(l.id)} className={cn(pill, level === l.id && pillOn)} title={l.hint}>
                {l.name}
              </button>
            ))}
            <button onClick={() => setLevel("all")} className={cn(pill, level === "all" && pillOn)}>
              All verbs
            </button>
          </div>
          <p className="mt-3 text-xs text-muted-foreground">{pool.length} verbs at this level</p>
        </Box>
        <Box tag="4 · Length" tone="bg-tag-peach">
          <div className="flex flex-wrap gap-2">
            {([10, 20, "all"] as const).map((n) => (
              <button key={n} onClick={() => setLength(n)} className={cn(pill, length === n && pillOn)}>
                {n === "all" ? "All verbs" : `${n} questions`}
              </button>
            ))}
          </div>
        </Box>
      </div>
      <div className="mt-10 flex justify-center">
        <Button size="lg" variant="pop" onClick={start} className="px-10 text-lg">
          ▶ Start game
        </Button>
      </div>
    </div>
  );
}

function Play({
  questions,
  mode,
  onExit,
  onRestart,
}: {
  questions: Question[];
  mode: Mode;
  onExit: () => void;
  onRestart: () => void;
}) {
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState("");
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [checked, setChecked] = useState<Answer | null>(null);
  const [hint, setHint] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const done = answers.length === questions.length && !checked;
  if (done || (answers.length === questions.length && mode === "exam")) {
    return <Results answers={answers} onExit={onExit} onRestart={onRestart} />;
  }

  const q = questions[index]!;
  const expected = q.verb[q.field];

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (checked) return next();
    const answer: Answer = { ...q, given: value, correct: isCorrectAnswer(expected, value) };
    setAnswers((a) => [...a, answer]);
    if (mode === "practice") setChecked(answer);
    else advance();
  }

  function advance() {
    setValue("");
    setHint(false);
    setChecked(null);
    setIndex((i) => Math.min(i + 1, questions.length - 1));
    setTimeout(() => inputRef.current?.focus(), 0);
  }

  function next() {
    if (answers.length === questions.length) {
      setChecked(null);
      return;
    }
    advance();
  }

  const score = answers.filter((a) => a.correct).length;

  return (
    <div className="mx-auto max-w-3xl">
      <div className="flex items-center justify-between text-sm font-bold text-muted-foreground">
        <span>
          Question {index + 1} / {questions.length}
        </span>
        {mode === "practice" && (
          <span>
            ✓ {score} / {answers.length}
          </span>
        )}
        <button onClick={onExit} className="underline underline-offset-4 hover:text-primary">
          Quit
        </button>
      </div>
      <Progress value={(answers.length / questions.length) * 100} className="mt-2 h-2 bg-secondary" />

      <form onSubmit={submit} className="mt-8 overflow-hidden rounded-3xl border border-primary bg-card">
        <div className="grid grid-cols-2 md:grid-cols-4">
          {FIELDS.map((f) => (
            <div key={f} className="border-b border-r border-primary/20 p-4 last:border-r-0 md:border-b-0">
              <p className="font-serif text-xs uppercase tracking-wider text-muted-foreground">{FIELD_LABELS[f]}</p>
              {f === q.field ? (
                <Input
                  ref={inputRef}
                  autoFocus
                  autoComplete="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={value}
                  disabled={!!checked}
                  onChange={(e) => setValue(e.target.value)}
                  placeholder="?"
                  aria-label={FIELD_LABELS[f]}
                  className="mt-2 h-11 rounded-xl border-primary bg-tag-sand/40 text-lg font-bold"
                />
              ) : (
                <p className="mt-2 text-xl font-bold text-foreground">{q.verb[f]}</p>
              )}
            </div>
          ))}
        </div>
        {checked && (
          <div
            className={cn(
              "flex items-start gap-3 border-t border-primary/20 px-5 py-4",
              checked.correct ? "bg-tag-sage/60" : "bg-tag-pink/60",
            )}
            role="status"
          >
            {checked.correct ? <Check className="mt-0.5 h-5 w-5 text-racing" /> : <X className="mt-0.5 h-5 w-5 text-primary" />}
            <p className="font-semibold">
              {checked.correct ? "Well done! " : "Not quite. "}
              <span className="font-normal">
                Answer: <strong>{expected}</strong>
              </span>
            </p>
          </div>
        )}
        {hint && !checked && (
          <p className="border-t border-primary/20 px-5 py-3 text-sm text-muted-foreground">
            Hint: <span className="font-mono text-base font-bold tracking-widest text-foreground">{hintFor(expected)}</span>
          </p>
        )}
        <div className="flex flex-wrap justify-end gap-3 border-t border-primary/20 p-4">
          {mode === "practice" && !checked && (
            <Button type="button" variant="outline" onClick={() => setHint(true)}>
              <Lightbulb /> Hint
            </Button>
          )}
          <Button type="submit" variant="popPrimary">
            {checked ? (answers.length === questions.length ? "See results" : "Next →") : "Check"}
          </Button>
        </div>
      </form>
    </div>
  );
}

function Results({ answers, onExit, onRestart }: { answers: Answer[]; onExit: () => void; onRestart: () => void }) {
  const score = answers.filter((a) => a.correct).length;
  const pct = answers.length ? Math.round((score / answers.length) * 100) : 0;
  const wrong = answers.filter((a) => !a.correct);
  return (
    <div className="mx-auto max-w-3xl text-center">
      <div className="rounded-3xl border border-primary bg-card p-8">
        <p className="font-serif italic text-muted-foreground">Results</p>
        <p className="mt-1 text-6xl font-bold text-primary">
          {score}/{answers.length}
        </p>
        <p className="mt-2 text-lg font-semibold">
          {pct === 100 ? "Perfect! 🏆" : pct >= 70 ? "Great job! 🎉" : pct >= 40 ? "Keep practising! 💪" : "Don't give up! 📚"}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="popPrimary" onClick={onRestart}>
            <RotateCcw /> Play again
          </Button>
          <Button variant="popCard" onClick={onExit}>
            Change options
          </Button>
        </div>
      </div>
      {wrong.length > 0 && (
        <div className="mt-8 overflow-hidden rounded-3xl border border-primary/40 bg-card text-left">
          <p className="border-b border-primary/20 px-5 py-3 font-serif text-lg font-bold">To review</p>
          <ul>
            {wrong.map((a, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-x-3 border-b border-primary/10 px-5 py-3 last:border-0">
                <span className="font-bold">{a.verb.infinitive}</span>
                <span className="text-xs uppercase tracking-wider text-muted-foreground">{FIELD_LABELS[a.field]}</span>
                <span className="text-primary line-through">{a.given || "—"}</span>
                <span className="font-bold text-racing">{a.verb[a.field]}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function VerbList() {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<VerbLevel | "all">("all");
  const rows = useMemo(() => {
    const n = query.toLowerCase().trim();
    return VERBS.filter(
      (v) =>
        (level === "all" || v.level === level) &&
        (!n || [v.infinitive, v.past, v.participle, v.spanish].some((x) => x.toLowerCase().includes(n))),
    ).sort((a, b) => a.infinitive.localeCompare(b.infinitive));
  }, [query, level]);

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <button onClick={() => setLevel("all")} className={cn(pill, level === "all" && pillOn)}>
          All ({VERBS.length})
        </button>
        {VERB_LEVELS.map((l) => (
          <button key={l.id} onClick={() => setLevel(l.id)} className={cn(pill, level === l.id && pillOn)}>
            {l.name}
          </button>
        ))}
      </div>
      <label className="relative mt-4 block">
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search a verb or translation…"
          className="h-11 rounded-full bg-card pl-10"
        />
      </label>
      <div className="mt-5 overflow-x-auto rounded-3xl border border-primary bg-card">
        <table className="w-full text-left text-sm">
          <thead className="bg-primary text-primary-foreground">
            <tr>
              {(["infinitive", "past", "participle", "spanish"] as const).map((f) => (
                <th key={f} className="px-4 py-3 font-serif font-semibold">
                  {FIELD_LABELS[f]}
                </th>
              ))}
              <th className="px-4 py-3 font-serif font-semibold">Level</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((v) => (
              <tr key={v.infinitive} className="border-t border-primary/10 odd:bg-muted/40">
                <td className="px-4 py-2.5 font-bold">{v.infinitive}</td>
                <td className="px-4 py-2.5">{v.past}</td>
                <td className="px-4 py-2.5">{v.participle}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{v.spanish}</td>
                <td className="px-4 py-2.5 text-xs font-bold text-muted-foreground">
                  {VERB_LEVELS.find((l) => l.id === v.level)?.name}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="p-6 text-center text-muted-foreground">No verbs match your search.</p>}
      </div>
    </div>
  );
}
