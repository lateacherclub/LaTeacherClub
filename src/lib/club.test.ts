import { describe, expect, it } from "vitest";
import { canManageClubPost } from "./club";
describe("club post ownership controls (database policies remain authoritative)", () => {
  it("lets a teacher manage their own request", () =>
    expect(canManageClubPost("teacher-a", "teacher-a", false)).toBe(true));
  it("does not let a teacher manage another teacher’s request", () =>
    expect(canManageClubPost("teacher-b", "teacher-a", false)).toBe(false));
  it("lets the admin moderate requests", () =>
    expect(canManageClubPost("admin", "teacher-a", true)).toBe(true));
  it("does not show management to signed-out visitors", () =>
    expect(canManageClubPost(undefined, "teacher-a", true)).toBe(false));
});
