import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FolderOpen, Presentation } from "lucide-react";
import { SKILL_ICONS } from "@/lib/skill-icons";
import { Button } from "@/components/ui/button";
import { ClubUpdates } from "@/components/ClubUpdates";
import { Logo } from "@/components/Logo";
import { IconRow } from "@/components/SiteFooter";
import { InstallPlatform } from "@/components/InstallPlatform";
import { InstallVerbsApp, VERBS_APP_URL } from "@/components/InstallVerbsApp";
import verbsLogo from "@/assets/learn-your-irregulars-logo.png.asset.json";
import { LEVELS, MAIN_DRIVE_URL, SKILLS, type Level } from "@/lib/catalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "La Teacher Club · English Teachers Collective" },
      {
        name: "description",
        content:
          "English teaching resources from Starters to C2 Proficiency, organised by skill, with Canva presentations, Drive folders and irregular verbs practice.",
      },
      { property: "og:title", content: "La Teacher Club · Resources for English teachers" },
      {
        property: "og:description",
        content: "Resources from Starters to C2 Proficiency: Canva, Drive, QR codes and irregular verbs.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});


function LevelCard({ level }: { level: Level }) {
  return (
    <Link
      to="/resources"
      search={{ level: level.id }}
      className="group flex flex-col rounded-3xl border border-primary/30 bg-card p-5 shadow-soft transition-colors hover:border-primary"
    >
      <span className={`self-start rounded-full border border-primary/30 px-3 py-0.5 font-serif text-xs ${level.tag}`}>
        {level.cefr}
      </span>
      <h3 className="mt-3 text-2xl font-bold text-foreground">{level.name}</h3>
      {level.group === "suite" && <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{level.short}</p>}
      <p className="mt-2 text-sm text-muted-foreground">{level.blurb}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
        See resources <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </span>
    </Link>
  );
}

function SectionTitle({ tag, title, text, tone }: { tag: string; title: string; text: string; tone: string }) {
  return (
    <div className="mb-6 max-w-2xl">
      <span className={`inline-block rounded-full border border-primary/40 px-3 py-0.5 font-serif text-xs uppercase tracking-wider ${tone}`}>
        {tag}
      </span>
      <h2 className="mt-3 text-3xl font-bold text-foreground sm:text-4xl">{title}</h2>
      <p className="mt-2 text-muted-foreground">{text}</p>
    </div>
  );
}

function Index() {
  const yle = LEVELS.filter((l) => l.group === "yle");
  const suite = LEVELS.filter((l) => l.group === "suite");
  return (
    <div>
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-5 pb-10 pt-12 text-center sm:pt-16">
        <Logo className="mx-auto h-44 w-44 sm:h-56 sm:w-56" />
        <p className="mt-6 font-serif text-lg italic text-muted-foreground">English Teachers Collective</p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button asChild size="lg" variant="popPrimary">
            <a href={MAIN_DRIVE_URL} target="_blank" rel="noreferrer">
              <FolderOpen /> Open Google Drive
            </a>
          </Button>
          <Button asChild size="lg" variant="popCard">
            <Link to="/resources">
              <Presentation /> Explore resources
            </Link>
          </Button>
          <InstallPlatform />
        </div>
        <IconRow className="mt-14" />
      </section>

      <ClubUpdates />

      {/* Levels */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <SectionTitle
          tag="Young Learners · YLE"
          tone="bg-tag-blue"
          title="For young learners"
          text="Pre A1 Starters, A1 Movers and A2 Flyers: games, songs and worksheets for Primary."
        />
        <div className="grid gap-4 sm:grid-cols-3">
          {yle.map((l) => (
            <LevelCard key={l.id} level={l} />
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-12">
        <SectionTitle
          tag="Cambridge English Qualifications"
          tone="bg-tag-pink"
          title="From A2 Key to C2 Proficiency"
          text="Exam preparation material organised by CEFR level."
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {suite.map((l) => (
            <LevelCard key={l.id} level={l} />
          ))}
        </div>
      </section>

      {/* Skills */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <SectionTitle
          tag="Skills"
          tone="bg-tag-sage"
          title="Browse by skill"
          text="The four exam skills, plus grammar, vocabulary and activities to get the lesson going."
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {SKILLS.map((s) => {
            const Icon = SKILL_ICONS[s.id];
            return (
              <Link
                key={s.id}
                to="/resources"
                search={{ skill: s.id }}
                className="flex flex-col items-center rounded-3xl border border-primary/30 bg-card p-5 text-center transition-colors hover:border-primary hover:bg-accent"
              >
                <Icon className="h-8 w-8 text-primary" strokeWidth={1.6} />
                <span className="mt-3 font-serif text-lg font-bold leading-tight text-foreground">{s.name}</span>
                <span className="mt-1 text-xs text-muted-foreground">{s.hint}</span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Irregular verbs */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="rounded-[2rem] bg-navy p-8 text-center text-navy-foreground sm:p-12">
          <div className="mx-auto mb-5 h-32 w-32 overflow-hidden rounded-full bg-background ring-4 ring-navy-foreground/20 sm:h-36 sm:w-36">
            <img
              src={verbsLogo.url}
              alt="Learn Your Irregulars by La Teacher Club"
              className="h-full w-full scale-110 object-contain"
            />
          </div>
          <p className="font-serif italic opacity-80">English irregular verbs game</p>
          <h2 className="mt-1 text-4xl font-bold sm:text-5xl">Learn Your Irregulars</h2>
          <p className="mx-auto mt-3 max-w-xl opacity-85">
            200 verbs with past simple, past participle and Spanish translation. Practice mode with hints or exam mode,
            by level.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" variant="pop">
              <a href={VERBS_APP_URL} target="_blank" rel="noopener noreferrer">▶ Start practising</a>
            </Button>
            <InstallVerbsApp variant="secondary" />
          </div>
        </div>
      </section>

      {/* Plain information, not links */}
      <section className="mx-auto max-w-3xl px-5 pt-4 text-center text-sm text-muted-foreground">
        <p>
          Canva presentations open in view-only mode so original templates stay safe. Every resource has a QR code you
          can download to project in class or print on worksheets. Each level can link to its own Google Drive folder.
        </p>
      </section>
    </div>
  );
}
