import { describe, expect, it } from "vitest";
import { gmailComposeUrl, inviteEmailHtml, inviteEmailText, INVITE_SUBJECT } from "./invite-email";

const link = "https://x.supabase.co/auth/v1/verify?token=abc&type=invite";
describe("invite email", () => {
  it("I'M IN! button points at the invitation link", () => {
    expect(inviteEmailHtml(link)).toContain(`href="${link.replace(/&/g, "&amp;")}"`);
    expect(inviteEmailHtml(link)).toContain("I'M IN!");
    expect(inviteEmailText(link)).toContain(link);
  });
  it("Gmail compose carries recipient, subject and link", () => {
    const u = new URL(gmailComposeUrl("t@x.com", link));
    expect(u.searchParams.get("to")).toBe("t@x.com");
    expect(u.searchParams.get("su")).toBe(INVITE_SUBJECT);
    expect(u.searchParams.get("body")).toContain(link);
  });
});
