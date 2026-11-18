import { describe, expect, it } from "vitest";
import { detectKind, publicUrl, toCanvaEmbedUrl, toCanvaViewUrl } from "./catalog";

describe("Canva links always open read-only", () => {
  it("turns an edit link into the view link", () => {
    expect(
      toCanvaViewUrl("https://www.canva.com/design/DAF123abc/XyZtoken/edit?utm_content=DAF&utm_source=sharebutton"),
    ).toBe("https://www.canva.com/design/DAF123abc/XyZtoken/view");
  });

  it("keeps a view link as a view link", () => {
    expect(toCanvaViewUrl("https://www.canva.com/design/DAF123abc/view")).toBe(
      "https://www.canva.com/design/DAF123abc/view",
    );
  });

  it("turns a presentation link into the view link", () => {
    expect(toCanvaViewUrl("https://canva.com/design/DAF123abc/Tok/watch")).toBe(
      "https://www.canva.com/design/DAF123abc/Tok/view",
    );
  });

  it("builds an embeddable read-only link", () => {
    expect(toCanvaEmbedUrl("https://www.canva.com/design/DAF123abc/Tok/edit")).toBe(
      "https://www.canva.com/design/DAF123abc/Tok/view?embed",
    );
  });

  it("detects Canva and Drive links", () => {
    expect(detectKind("https://www.canva.com/design/DAF/edit")).toBe("canva");
    expect(detectKind("https://drive.google.com/drive/folders/abc")).toBe("drive");
    expect(detectKind("https://example.com")).toBe("other");
  });

  it("forces Canva to view-only by default but keeps class links exactly as pasted", () => {
    const edit = "https://www.canva.com/design/DAF123abc/Tok/edit";
    expect(publicUrl(edit, "canva")).toBe("https://www.canva.com/design/DAF123abc/Tok/view");
    expect(publicUrl(edit, "canva", true)).toBe(edit);
  });
});
