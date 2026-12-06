export const TAG_SUGGESTIONS = [
  "Conditionals", "Phrasal Verbs", "Present Perfect", "Past Continuous",
  "Food", "Travel", "Christmas", "Halloween", "Warmers", "Games",
];

export function normaliseTags(values: readonly string[]): string[] {
  const seen = new Set<string>();
  return values.flatMap((value) => value.split(",")).map((value) => value.trim().replace(/\s+/g, " ")).filter((value) => {
    const key = value.toLocaleLowerCase("en");
    if (!key || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export function matchesResourceSearch(resource: { title: string; description: string; tags?: readonly string[] }, query: string): boolean {
  const needle = query.trim().toLocaleLowerCase("en");
  return !needle || [resource.title, resource.description, ...(resource.tags ?? [])].join(" ").toLocaleLowerCase("en").includes(needle);
}