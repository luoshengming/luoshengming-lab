import { describe, expect, it } from "vitest";
import { canonicalPageUrl, site } from "./site";

describe("canonicalPageUrl", () => {
  it.each([
    ["/projects/", "", "/projects/"],
    ["/lab-preview/projects/", "/lab-preview", "/projects/"],
    ["/lab-preview/", "/lab-preview", "/"],
    ["/lab-preview", "/lab-preview", "/"],
    ["/lab-preview-extra/", "/lab-preview", "/lab-preview-extra/"],
  ])(
    "preserves the canonical destination for %s with mount %s",
    (path, base, expected) => {
      expect(canonicalPageUrl(path, base)).toBe(site.url + expected);
    },
  );
});
