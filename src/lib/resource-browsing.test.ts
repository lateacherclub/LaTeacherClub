import { describe, expect, it } from "vitest";
import { readSavedResources, savedResourcesKey, sortResources, toggleSavedResource } from "./resource-browsing";

const resources = [
  { id: "1", title: "Zebra", created_at: "2026-12-01T10:00:00Z" },
  { id: "2", title: "apple", created_at: "2026-12-03T10:00:00Z" },
  { id: "3", title: "Books", created_at: "2026-12-02T10:00:00Z" },
];

describe("Resource browsing", () => {
  it("orders newest first without changing the catalogue", () => {
    expect(sortResources(resources, "newest").map((r) => r.id)).toEqual(["2", "3", "1"]);
    expect(resources.map((r) => r.id)).toEqual(["1", "2", "3"]);
  });
  it("orders titles A–Z regardless of case", () => {
    expect(sortResources(resources, "title").map((r) => r.title)).toEqual(["apple", "Books", "Zebra"]);
  });
  it("saves and removes only the selected resource", () => {
    expect(toggleSavedResource(["1"], "2")).toEqual(["1", "2"]);
    expect(toggleSavedResource(["1", "2"], "1")).toEqual(["2"]);
  });
  it("keeps local saved lists separate for different accounts", () => {
    expect(savedResourcesKey("teacher-a")).not.toBe(savedResourcesKey("teacher-b"));
  });
  it("reads persisted IDs and recovers from invalid storage", () => {
    expect(readSavedResources('["1", "1", 2, "3"]')).toEqual(["1", "3"]);
    expect(readSavedResources("invalid")).toEqual([]);
  });
});