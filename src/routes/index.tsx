import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, FolderOpen, Presentation, QrCode } from "lucide-react";
import { SKILL_ICONS } from "@/lib/skill-icons";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";
import { IconRow } from "@/components/SiteFooter";
import { LEVELS, MAIN_DRIVE_URL, SKILLS, type Level } from "@/lib/catalog";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "La Teacher Club · Recursos para profes de inglés por niveles Cambridge" },
      {
        name: "description",
        content:
          "Recursos de inglés de Starters a C2 Proficiency, organizados por destrezas, con presentaciones de Canva, carpetas de Drive y práctica de verbos irregulares.",
      },
      { property: "og:title", content: "La Teacher Club · Recursos para profes de inglés" },
      {
        property: "og:description",
        content: "Recursos de Starters a C2 Proficiency: Canva, Drive, códigos QR y verbos irregulares.",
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
      to="/recursos"
      search={{ nivel: level.id }}
      className="group flex flex-col rounded-3xl border border-primary/30 bg-card p-5 shadow-soft transition-colors hover:border-primary"
    >
      <span className={`self-start rounded-full border border-primary/30 px-3 py-0.5 font-serif text-xs ${level.tag}`}>
        {level.cefr}
      </span>
      <h3 className="mt-3 text-2xl font-bold text-foreground">{level.name}</h3>
      {level.group === "suite" && <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{level.short}</p>}
      <p className="mt-2 text-sm text-muted-foreground">{level.blurb}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary">
        Ver recursos <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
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
        <h1 className="mx-auto mt-2 max-w-3xl text-4xl font-bold leading-tight text-foreground sm:text-6xl">
          Recursos de inglés para profes, <span className="text-primary">de Starters a C2</span>
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-muted-foreground">
          Presentaciones de Canva interactivas, carpetas de Drive y práctica de verbos irregulares, ordenado por niveles
          Cambridge y por destrezas.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Button asChild size="lg" variant="popPrimary">
            <a href={MAIN_DRIVE_URL} target="_blank" rel="noreferrer">
              <FolderOpen /> Abrir Google Drive
            </a>
          </Button>
          <Button asChild size="lg" variant="popCard">
            <Link to="/recursos">
              <Presentation /> Explorar recursos
            </Link>
          </Button>
        </div>
        <IconRow className="mt-14" />
      </section>

      {/* Levels */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <SectionTitle
          tag="Young Learners · YLE"
          tone="bg-tag-blue"
          title="Para los más pequeños"
          text="Pre A1 Starters, A1 Movers y A2 Flyers: juegos, canciones y fichas para Primaria."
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
          title="De A2 Key a C2 Proficiency"
          text="Material de preparación de exámenes organizado por nivel del Marco Común Europeo."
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
          tag="Destrezas"
          tone="bg-tag-sage"
          title="Busca por destreza"
          text="Las cuatro destrezas del examen, más gramática, vocabulario y actividades para arrancar la clase."
        />
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
          {SKILLS.map((s) => {
            const Icon = SKILL_ICONS[s.id];
            return (
              <Link
                key={s.id}
                to="/recursos"
                search={{ destreza: s.id }}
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

      {/* Features band */}
      <section className="mx-auto max-w-6xl px-5 py-12">
        <div className="grid gap-6 rounded-[2rem] bg-primary p-8 text-primary-foreground sm:p-12 md:grid-cols-2">
          <div>
            <p className="font-serif italic opacity-80">English irregular verbs game</p>
            <h2 className="mt-1 text-4xl font-bold">Learn Your Irregulars</h2>
            <p className="mt-3 opacity-85">
              200 verbos con pasado, participio y traducción. Modo práctica con pistas o modo examen, por niveles.
            </p>
            <Button asChild size="lg" variant="pop" className="mt-6">
              <Link to="/verbos">
                ▶ Empezar a practicar
              </Link>
            </Button>
          </div>
          <ul className="grid gap-4 self-center">
            <li className="flex gap-3 rounded-2xl bg-primary-foreground/10 p-4">
              <Presentation className="mt-0.5 h-5 w-5 shrink-0" />
              <span>
                <strong>Canva en solo lectura.</strong> Las presentaciones se abren en modo visualización, sin tocar la plantilla original.
              </span>
            </li>
            <li className="flex gap-3 rounded-2xl bg-primary-foreground/10 p-4">
              <QrCode className="mt-0.5 h-5 w-5 shrink-0" />
              <span>
                <strong>Código QR para cada enlace.</strong> Descárgalo en PNG para proyectarlo o imprimirlo en fichas.
              </span>
            </li>
            <li className="flex gap-3 rounded-2xl bg-primary-foreground/10 p-4">
              <FolderOpen className="mt-0.5 h-5 w-5 shrink-0" />
              <span>
                <strong>Carpetas de Drive por nivel.</strong> Acceso directo a los archivos descargables.
              </span>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}
