export const MAIN_DRIVE_URL = "https://drive.google.com/drive/u/2/my-drive";

export type LevelId = "starters" | "movers" | "flyers" | "ket" | "pet" | "fce" | "cae" | "cpe";
export type SkillId =
  | "reading"
  | "writing"
  | "listening"
  | "speaking"
  | "grammar-vocabulary"
  | "games-warmers";

export type Level = {
  id: LevelId;
  name: string;
  short: string;
  cefr: string;
  group: "yle" | "suite";
  blurb: string;
  tag: string;
};

export const LEVELS: Level[] = [
  { id: "starters", name: "Starters", short: "Starters", cefr: "Pre-A1", group: "yle", blurb: "First steps: vocabulary, colours, numbers and routines.", tag: "bg-tag-blue" },
  { id: "movers", name: "Movers", short: "Movers", cefr: "A1", group: "yle", blurb: "Simple sentences, short stories and basic communication.", tag: "bg-tag-pink" },
  { id: "flyers", name: "Flyers", short: "Flyers", cefr: "A2", group: "yle", blurb: "More independence: texts, descriptions and conversations.", tag: "bg-tag-sage" },
  { id: "ket", name: "A2 Key", short: "KET", cefr: "A2", group: "suite", blurb: "Everyday English for everyday situations.", tag: "bg-tag-peach" },
  { id: "pet", name: "B1 Preliminary", short: "PET", cefr: "B1", group: "suite", blurb: "Practical English for travel, study and work.", tag: "bg-tag-blue" },
  { id: "fce", name: "B2 First", short: "FCE", cefr: "B2", group: "suite", blurb: "Independent English for study and work.", tag: "bg-tag-pink" },
  { id: "cae", name: "C1 Advanced", short: "CAE", cefr: "C1", group: "suite", blurb: "Advanced English for academic and professional life.", tag: "bg-tag-sage" },
  { id: "cpe", name: "C2 Proficiency", short: "CPE", cefr: "C2", group: "suite", blurb: "Mastery level, close to a native speaker.", tag: "bg-tag-peach" },
];

export type Skill = { id: SkillId; name: string; hint: string };

export const SKILLS: Skill[] = [
  { id: "reading", name: "Reading", hint: "Understanding texts" },
  { id: "writing", name: "Writing", hint: "Written production" },
  { id: "listening", name: "Listening", hint: "Understanding audio" },
  { id: "speaking", name: "Speaking", hint: "Spoken production" },
  { id: "grammar-vocabulary", name: "Grammar & Vocabulary", hint: "Language in use" },
  { id: "games-warmers", name: "Games & Warmers", hint: "Fun starters and fillers" },
];

export const RESOURCE_KINDS = [
  { id: "canva", name: "Canva" },
  { id: "drive", name: "Google Drive" },
  { id: "other", name: "Other link" },
] as const;
export type ResourceKind = (typeof RESOURCE_KINDS)[number]["id"];

export function levelById(id: string) {
  return LEVELS.find((l) => l.id === id);
}
export function skillById(id: string) {
  return SKILLS.find((s) => s.id === id);
}

function parseUrl(raw: string): URL | null {
  try {
    return new URL(raw.trim());
  } catch {
    return null;
  }
}

export function isCanvaUrl(raw: string) {
  const u = parseUrl(raw);
  if (!u) return false;
  return u.hostname === "canva.com" || u.hostname.endsWith(".canva.com") || u.hostname === "canva.link";
}

export function detectKind(raw: string): ResourceKind {
  const u = parseUrl(raw);
  if (!u) return "other";
  if (isCanvaUrl(raw)) return "canva";
  if (u.hostname === "drive.google.com" || u.hostname === "docs.google.com") return "drive";
  return "other";
}

/**
 * Turns any Canva design link (edit, view, watch, present…) into its read-only
 * view link, so the original template can never be opened in the editor from here.
 * Non-design links (e.g. canva.link short links) are returned unchanged.
 */
export function toCanvaViewUrl(raw: string): string {
  const u = parseUrl(raw);
  if (!u || !isCanvaUrl(raw)) return raw.trim();
  const m = u.pathname.match(/^\/design\/([^/]+)(?:\/([^/]+))?(?:\/(edit|view|watch|present|remix))?\/?$/);
  if (!m) return raw.trim();
  const [, designId, token] = m;
  // When only an action word follows the id (e.g. /design/ID/view), there is no share token.
  const isAction = token && ["edit", "view", "watch", "present", "remix"].includes(token);
  const tokenPart = token && !isAction ? `/${token}` : "";
  return `https://www.canva.com/design/${designId}${tokenPart}/view`;
}

export function toCanvaEmbedUrl(raw: string): string | null {
  const view = toCanvaViewUrl(raw);
  if (!/^https:\/\/www\.canva\.com\/design\/.+\/view$/.test(view)) return null;
  return `${view}?embed`;
}

/**
 * The link shown to visitors. Canva links are forced to read-only view, unless the admin
 * marked the resource as a class link that students should work in (kept exactly as pasted).
 */
export function publicUrl(raw: string, kind: string, keepOriginal = false) {
  return kind === "canva" && !keepOriginal ? toCanvaViewUrl(raw) : raw.trim();
}
