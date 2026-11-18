import { describe, expect, it } from "vitest";
import { VERBS, isCorrectAnswer } from "./verbs";

describe("irregular verb answers", () => {
  it("accepts any listed alternative", () => {
    expect(isCorrectAnswer("learnt / learned", "learned")).toBe(true);
    expect(isCorrectAnswer("learnt / learned", "learnt")).toBe(true);
  });

  it("ignores case, accents and a leading 'to'", () => {
    expect(isCorrectAnswer("go", "To Go")).toBe(true);
    expect(isCorrectAnswer("oír", "oir")).toBe(true);
  });

  it("rejects wrong forms", () => {
    expect(isCorrectAnswer("went", "goed")).toBe(false);
    expect(isCorrectAnswer("went", "")).toBe(false);
  });

  it("every verb has infinitive, past, participle and Spanish translation", () => {
    expect(VERBS.length).toBeGreaterThan(150);
    for (const v of VERBS) {
      expect(v.infinitive && v.past && v.participle && v.spanish).toBeTruthy();
    }
  });
});
