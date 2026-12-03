export type ResourceSort = "newest" | "title";

export function sortResources<T extends { id: string; title: string; created_at: string }>(resources: readonly T[], sort: ResourceSort): T[] {
  return [...resources].sort((a, b) => {
    const order = sort === "title"
      ? a.title.localeCompare(b.title, "en", { sensitivity: "base", numeric: true })
      : Date.parse(b.created_at) - Date.parse(a.created_at);
    return order || a.id.localeCompare(b.id);
  });
}

export function savedResourcesKey(userId: string): string {
  return `ltc-saved-resources:${userId}`;
}

export function readSavedResources(value: string | null): string[] {
  try {
    const parsed: unknown = JSON.parse(value ?? "[]");
    return Array.isArray(parsed) ? [...new Set(parsed.filter((id): id is string => typeof id === "string"))] : [];
  } catch {
    return [];
  }
}

export function toggleSavedResource(ids: readonly string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((saved) => saved !== id) : [...ids, id];
}