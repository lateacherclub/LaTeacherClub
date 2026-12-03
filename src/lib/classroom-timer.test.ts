import { describe, expect, it } from "vitest";
import { remainingSeconds, formatTime, TIMER_PRESETS } from "./classroom-timer";

describe("classroom timer", () => {
  it("offers one, two, three and five minute presets", () => {
    expect(TIMER_PRESETS).toEqual([60, 120, 180, 300]);
  });
  it("uses elapsed time even when browser ticks are delayed", () => {
    expect(remainingSeconds(61000, 12000)).toBe(49);
  });
  it("stops at zero without negative time", () => {
    expect(remainingSeconds(61000, 62000)).toBe(0);
  });
  it("formats minutes and seconds", () => {
    expect(formatTime(125)).toBe("02:05");
  });
});