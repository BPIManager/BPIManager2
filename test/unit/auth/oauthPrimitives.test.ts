import { describe, it, expect } from "vitest";
import { createHash } from "crypto";
import { verifyPkce } from "@/utils/oauth/pkce";
import { isSafeRedirectUri } from "@/schemas/oauth";

describe("verifyPkce", () => {
  const verifier = "a".repeat(43);
  const challenge = createHash("sha256").update(verifier).digest("base64url");

  it("S256 のチャレンジと一致する verifier を受理すること", () => {
    expect(verifyPkce(verifier, challenge)).toBe(true);
  });

  it("一致しない verifier と、平文のチャレンジ(plain)は拒否すること", () => {
    expect(verifyPkce("b".repeat(43), challenge)).toBe(false);
    expect(verifyPkce(verifier, verifier)).toBe(false);
  });
});

describe("isSafeRedirectUri", () => {
  it.each([
    "https://example.com/cb",
    "http://localhost:3000/cb",
    "http://127.0.0.1/cb",
    "http://[::1]:8080/cb",
  ])("%s を受理すること", (uri) => {
    expect(isSafeRedirectUri(uri)).toBe(true);
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,x",
    "http://example.com/cb",
    "http://localhost.evil.com/cb",
    "ftp://example.com/cb",
    "//example.com/cb",
    "not a url",
    "",
  ])("%s を拒否すること", (uri) => {
    expect(isSafeRedirectUri(uri)).toBe(false);
  });
});
