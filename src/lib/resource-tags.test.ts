import { describe, expect, it } from "vitest";
import { matchesResourceSearch, normaliseTags } from "./resource-tags";

describe("Topic and grammar tags", () => {
  it("keeps multiple custom topics and grammar tags", () => {
    expect(normaliseTags(["Conditionals, Travel", "Phrasal Verbs"])).toEqual(["Conditionals", "Travel", "Phrasal Verbs"]);
  });
  it("removes duplicate tags regardless of case and empty entries", () => {
    expect(normaliseTags([" Food ", "food", "", "  Past   Continuous "])).toEqual(["Food", "Past Continuous"]);
  });
  it("finds a resource by its grammar tag even when the title has no match", () => {
    const resource = { title: "Board game", description: "Pair activity", tags: ["Conditionals", "Travel"] };
    expect(matchesResourceSearch(resource, "conditionals")).toBe(true);
    expect(matchesResourceSearch(resource, "Christmas")).toBe(false);
  });
  it("keeps tags optional and preserves title and description search", () => {
    const resource = { title: "Speaking activity", description: "Food vocabulary" };
    expect(normaliseTags([])).toEqual([]);
    expect(matchesResourceSearch(resource, "speaking")).toBe(true);
    expect(matchesResourceSearch(resource, "food")).toBe(true);
    expect(matchesResourceSearch(resource, "Travel")).toBe(false);
  });
});