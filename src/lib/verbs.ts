export type VerbLevel = "yle" | "a2" | "b1" | "b2" | "c1" | "c2";
export type Verb = {
  infinitive: string;
  past: string;
  participle: string;
  spanish: string;
  level: VerbLevel;
};
export type VerbField = "infinitive" | "past" | "participle" | "spanish";

export const VERB_LEVELS: { id: VerbLevel; name: string; hint: string }[] = [
  { id: "yle", name: "Young Learners", hint: "Starters · Movers · Flyers" },
  { id: "a2", name: "A2 Key", hint: "KET" },
  { id: "b1", name: "B1 Preliminary", hint: "PET" },
  { id: "b2", name: "B2 First", hint: "FCE" },
  { id: "c1", name: "C1 Advanced", hint: "CAE" },
  { id: "c2", name: "C2 Proficiency", hint: "CPE" },
];

export const FIELD_LABELS: Record<VerbField, string> = {
  infinitive: "Infinitive",
  past: "Past Simple",
  participle: "Past Participle",
  spanish: "Traducción",
};

// [infinitive, past simple, past participle, Spanish] — alternatives separated by " / "
type Row = [string, string, string, string];

const YLE: Row[] = [
  ["be", "was / were", "been", "ser / estar"],
  ["have", "had", "had", "tener / haber"],
  ["do", "did", "done", "hacer"],
  ["go", "went", "gone", "ir"],
  ["come", "came", "come", "venir"],
  ["see", "saw", "seen", "ver"],
  ["eat", "ate", "eaten", "comer"],
  ["drink", "drank", "drunk", "beber"],
  ["run", "ran", "run", "correr"],
  ["swim", "swam", "swum", "nadar"],
  ["sing", "sang", "sung", "cantar"],
  ["sleep", "slept", "slept", "dormir"],
  ["sit", "sat", "sat", "sentarse"],
  ["get", "got", "got / gotten", "conseguir / obtener"],
  ["give", "gave", "given", "dar"],
  ["make", "made", "made", "hacer / fabricar"],
  ["read", "read", "read", "leer"],
  ["write", "wrote", "written", "escribir"],
  ["draw", "drew", "drawn", "dibujar"],
  ["ride", "rode", "ridden", "montar"],
  ["fly", "flew", "flown", "volar"],
  ["take", "took", "taken", "coger / tomar / llevar"],
  ["put", "put", "put", "poner"],
  ["say", "said", "said", "decir"],
  ["tell", "told", "told", "contar / decir"],
  ["know", "knew", "known", "saber / conocer"],
  ["think", "thought", "thought", "pensar / creer"],
  ["buy", "bought", "bought", "comprar"],
  ["find", "found", "found", "encontrar"],
  ["lose", "lost", "lost", "perder"],
  ["win", "won", "won", "ganar"],
  ["catch", "caught", "caught", "atrapar / coger"],
  ["throw", "threw", "thrown", "lanzar / tirar"],
  ["wear", "wore", "worn", "llevar puesto / vestir"],
  ["stand", "stood", "stood", "estar de pie / ponerse de pie"],
  ["fall", "fell", "fallen", "caer / caerse"],
  ["feel", "felt", "felt", "sentir / sentirse"],
  ["hear", "heard", "heard", "oír"],
  ["wake", "woke", "woken", "despertar / despertarse"],
  ["choose", "chose", "chosen", "elegir / escoger"],
];

const A2: Row[] = [
  ["begin", "began", "begun", "empezar / comenzar"],
  ["break", "broke", "broken", "romper"],
  ["bring", "brought", "brought", "traer"],
  ["build", "built", "built", "construir"],
  ["cut", "cut", "cut", "cortar"],
  ["drive", "drove", "driven", "conducir"],
  ["forget", "forgot", "forgotten", "olvidar"],
  ["grow", "grew", "grown", "crecer / cultivar"],
  ["hit", "hit", "hit", "golpear"],
  ["hold", "held", "held", "sostener / agarrar"],
  ["keep", "kept", "kept", "guardar / mantener"],
  ["leave", "left", "left", "dejar / salir / marcharse"],
  ["lend", "lent", "lent", "prestar"],
  ["let", "let", "let", "dejar / permitir"],
  ["meet", "met", "met", "conocer / quedar / encontrarse"],
  ["pay", "paid", "paid", "pagar"],
  ["send", "sent", "sent", "enviar / mandar"],
  ["sell", "sold", "sold", "vender"],
  ["show", "showed", "shown / showed", "mostrar / enseñar"],
  ["shut", "shut", "shut", "cerrar"],
  ["speak", "spoke", "spoken", "hablar"],
  ["spend", "spent", "spent", "gastar / pasar tiempo"],
  ["teach", "taught", "taught", "enseñar"],
  ["understand", "understood", "understood", "entender / comprender"],
  ["become", "became", "become", "convertirse / llegar a ser"],
  ["cost", "cost", "cost", "costar"],
  ["hurt", "hurt", "hurt", "doler / herir / hacer daño"],
  ["learn", "learnt / learned", "learnt / learned", "aprender"],
  ["mean", "meant", "meant", "significar / querer decir"],
  ["blow", "blew", "blown", "soplar"],
  ["dream", "dreamt / dreamed", "dreamt / dreamed", "soñar"],
  ["hide", "hid", "hidden", "esconder / esconderse"],
  ["ring", "rang", "rung", "sonar / llamar por teléfono"],
  ["steal", "stole", "stolen", "robar"],
  ["can", "could", "been able", "poder"],
  ["set", "set", "set", "poner / fijar / establecer"],
];

const B1: Row[] = [
  ["bite", "bit", "bitten", "morder"],
  ["burn", "burnt / burned", "burnt / burned", "quemar"],
  ["deal", "dealt", "dealt", "tratar / ocuparse"],
  ["dig", "dug", "dug", "cavar"],
  ["feed", "fed", "fed", "alimentar / dar de comer"],
  ["fight", "fought", "fought", "luchar / pelear"],
  ["forgive", "forgave", "forgiven", "perdonar"],
  ["freeze", "froze", "frozen", "congelar / congelarse"],
  ["hang", "hung", "hung", "colgar"],
  ["lay", "laid", "laid", "poner / colocar / extender"],
  ["lead", "led", "led", "guiar / dirigir"],
  ["lie", "lay", "lain", "tumbarse / estar tumbado"],
  ["light", "lit", "lit", "encender / iluminar"],
  ["rise", "rose", "risen", "subir / elevarse"],
  ["shake", "shook", "shaken", "agitar / sacudir / temblar"],
  ["shine", "shone", "shone", "brillar"],
  ["shoot", "shot", "shot", "disparar"],
  ["sink", "sank", "sunk", "hundir / hundirse"],
  ["smell", "smelt / smelled", "smelt / smelled", "oler"],
  ["spell", "spelt / spelled", "spelt / spelled", "deletrear"],
  ["spill", "spilt / spilled", "spilt / spilled", "derramar"],
  ["stick", "stuck", "stuck", "pegar"],
  ["sting", "stung", "stung", "picar"],
  ["swing", "swung", "swung", "columpiar / balancear"],
  ["tear", "tore", "torn", "rasgar / romper"],
  ["upset", "upset", "upset", "disgustar / molestar"],
  ["bet", "bet", "bet", "apostar"],
  ["bend", "bent", "bent", "doblar / inclinarse"],
  ["shoot", "shot", "shot", "disparar / rodar"],
  ["spoil", "spoilt / spoiled", "spoilt / spoiled", "estropear / mimar"],
  ["lean", "leant / leaned", "leant / leaned", "apoyarse / inclinarse"],
  ["quit", "quit", "quit", "dejar / abandonar"],
  ["ride", "rode", "ridden", "montar / ir en"],
  ["sew", "sewed", "sewn / sewed", "coser"],
  ["slide", "slid", "slid", "deslizar / deslizarse"],
  ["spread", "spread", "spread", "extender / untar / propagar"],
  ["sweep", "swept", "swept", "barrer"],
  ["swear", "swore", "sworn", "jurar / decir palabrotas"],
].filter((r, i, arr) => arr.findIndex((x) => x[0] === r[0]) === i) as Row[];

const B2: Row[] = [
  ["arise", "arose", "arisen", "surgir"],
  ["bear", "bore", "born / borne", "soportar / dar a luz"],
  ["beat", "beat", "beaten", "vencer / golpear"],
  ["bind", "bound", "bound", "atar / encuadernar"],
  ["bleed", "bled", "bled", "sangrar"],
  ["broadcast", "broadcast", "broadcast", "emitir / retransmitir"],
  ["burst", "burst", "burst", "estallar / reventar"],
  ["cast", "cast", "cast", "lanzar / echar / repartir papeles"],
  ["cling", "clung", "clung", "aferrarse"],
  ["creep", "crept", "crept", "arrastrarse / deslizarse sigilosamente"],
  ["flee", "fled", "fled", "huir"],
  ["forbid", "forbade", "forbidden", "prohibir"],
  ["foresee", "foresaw", "foreseen", "prever"],
  ["forecast", "forecast", "forecast", "pronosticar / predecir"],
  ["kneel", "knelt / kneeled", "knelt / kneeled", "arrodillarse"],
  ["leap", "leapt / leaped", "leapt / leaped", "saltar / brincar"],
  ["overcome", "overcame", "overcome", "superar / vencer"],
  ["seek", "sought", "sought", "buscar"],
  ["shrink", "shrank", "shrunk", "encoger / encogerse"],
  ["spin", "spun", "spun", "girar / hilar"],
  ["spit", "spat", "spat", "escupir"],
  ["stink", "stank", "stunk", "apestar"],
  ["undertake", "undertook", "undertaken", "emprender / encargarse"],
  ["withdraw", "withdrew", "withdrawn", "retirar / sacar dinero"],
  ["weep", "wept", "wept", "llorar"],
  ["wind", "wound", "wound", "enrollar / dar cuerda / serpentear"],
  ["mislead", "misled", "misled", "engañar / confundir"],
  ["misunderstand", "misunderstood", "misunderstood", "malinterpretar"],
  ["strike", "struck", "struck", "golpear / atacar / hacer huelga"],
  ["split", "split", "split", "dividir / partir"],
  ["shed", "shed", "shed", "desprenderse / mudar"],
  ["sow", "sowed", "sown / sowed", "sembrar"],
  ["swell", "swelled", "swollen / swelled", "hinchar / hincharse"],
  ["overtake", "overtook", "overtaken", "adelantar"],
  ["outgrow", "outgrew", "outgrown", "quedarse pequeño / superar"],
  ["rewrite", "rewrote", "rewritten", "reescribir"],
  ["undo", "undid", "undone", "deshacer"],
  ["oversleep", "overslept", "overslept", "quedarse dormido"],
];

const C1: Row[] = [
  ["bid", "bid", "bid", "pujar / ofrecer"],
  ["breed", "bred", "bred", "criar / reproducirse"],
  ["grind", "ground", "ground", "moler / triturar"],
  ["override", "overrode", "overridden", "anular / invalidar"],
  ["sling", "slung", "slung", "lanzar / colgar"],
  ["slit", "slit", "slit", "rajar / cortar"],
  ["spring", "sprang", "sprung", "saltar / brotar"],
  ["stride", "strode", "stridden", "caminar a zancadas"],
  ["strive", "strove / strived", "striven / strived", "esforzarse"],
  ["thrust", "thrust", "thrust", "empujar / clavar"],
  ["tread", "trod", "trodden", "pisar"],
  ["wring", "wrung", "wrung", "escurrir / retorcer"],
  ["weave", "wove", "woven", "tejer"],
  ["undergo", "underwent", "undergone", "someterse / experimentar"],
  ["uphold", "upheld", "upheld", "defender / mantener"],
  ["withstand", "withstood", "withstood", "resistir / soportar"],
  ["dwell", "dwelt / dwelled", "dwelt / dwelled", "morar / habitar"],
  ["forgo", "forwent", "forgone", "renunciar a / privarse de"],
  ["outdo", "outdid", "outdone", "superar / sobrepasar"],
  ["mow", "mowed", "mown / mowed", "cortar el césped / segar"],
  ["sting", "stung", "stung", "picar / escocer"],
  ["stick", "stuck", "stuck", "pegar / clavar"],
  ["slay", "slew", "slain", "matar / asesinar"],
  ["fling", "flung", "flung", "arrojar / lanzar"],
  ["foretell", "foretold", "foretold", "predecir / presagiar"],
  ["withhold", "withheld", "withheld", "retener / ocultar"],
  ["outshine", "outshone", "outshone", "eclipsar / brillar más que"],
  ["overhear", "overheard", "overheard", "oír por casualidad"],
  ["overthrow", "overthrew", "overthrown", "derrocar"],
  ["underlie", "underlay", "underlain", "subyacer"],
].filter((r) => !["sting", "stick"].includes(r[0] ?? "")) as Row[];

const C2: Row[] = [
  ["beseech", "besought / beseeched", "besought / beseeched", "suplicar / implorar"],
  ["cleave", "cleft / clove / cleaved", "cleft / cloven / cleaved", "partir / hender"],
  ["gird", "girt / girded", "girt / girded", "ceñir / prepararse"],
  ["hew", "hewed", "hewn / hewed", "talar / tallar"],
  ["smite", "smote", "smitten", "golpear / castigar"],
  ["slink", "slunk", "slunk", "escabullirse"],
  ["strew", "strewed", "strewn / strewed", "esparcir / desparramar"],
  ["forbear", "forbore", "forborne", "abstenerse / contenerse"],
  ["rend", "rent", "rent", "desgarrar"],
  ["shear", "sheared", "shorn / sheared", "esquilar / trasquilar"],
  ["wed", "wed / wedded", "wed / wedded", "casarse / desposar"],
  ["beget", "begot", "begotten", "engendrar"],
  ["abide", "abode / abided", "abode / abided", "soportar / acatar"],
  ["behold", "beheld", "beheld", "contemplar"],
  ["forsake", "forsook", "forsaken", "abandonar / desamparar"],
  ["stave", "stove / staved", "stove / staved", "evitar / romper"],
  ["inlay", "inlaid", "inlaid", "incrustar"],
  ["interweave", "interwove", "interwoven", "entretejer"],
  ["browbeat", "browbeat", "browbeaten", "intimidar"],
  ["spellbind", "spellbound", "spellbound", "hechizar / cautivar"],
  ["unbend", "unbent", "unbent", "enderezar / relajarse"],
  ["bestride", "bestrode", "bestridden", "montar a horcajadas"],
];

function build(rows: Row[], level: VerbLevel): Verb[] {
  return rows.map(([infinitive, past, participle, spanish]) => ({
    infinitive,
    past,
    participle,
    spanish,
    level,
  }));
}

export const VERBS: Verb[] = [
  ...build(YLE, "yle"),
  ...build(A2, "a2"),
  ...build(B1, "b1"),
  ...build(B2, "b2"),
  ...build(C1, "c1"),
  ...build(C2, "c2"),
].filter((v, i, arr) => arr.findIndex((x) => x.infinitive === v.infinitive) === i);

export function normalizeAnswer(s: string) {
  return s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[.,;:!?¡¿"']/g, " ")
    .replace(/^\s*to\s+/, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** True when the answer matches any of the accepted forms (case, accents and a leading "to" ignored). */
export function isCorrectAnswer(expected: string, given: string) {
  const g = normalizeAnswer(given);
  if (!g) return false;
  const options = expected.split("/").map(normalizeAnswer).filter(Boolean);
  if (options.includes(g)) return true;
  // Accept "was / were" style full answers too
  const givenParts = given.split("/").map(normalizeAnswer).filter(Boolean);
  return givenParts.length > 1 && givenParts.every((p) => options.includes(p));
}

export function hintFor(expected: string) {
  const first = (expected.split("/")[0] ?? "").trim();
  return first
    .split(" ")
    .map((w) => w[0] + "·".repeat(Math.max(0, w.length - 1)))
    .join(" ");
}

export function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = a[i] as T;
    a[i] = a[j] as T;
    a[j] = tmp;
  }
  return a;
}
