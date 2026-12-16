import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  collectBoxClasses,
  renderSafelist,
} from "@/components/ui/complex/layout/box/collect";

const root = path.resolve(__dirname, "../../..");

describe("box-safelist.css", () => {
  it("Box 系の props の値がすべて読め、safelist が最新である（古ければ pnpm gen-box-safelist）", () => {
    const { classes, errors } = collectBoxClasses(root);
    expect(errors).toEqual([]);
    const current = readFileSync(
      path.join(root, "src/styles/box-safelist.css"),
      "utf8",
    );
    expect(current).toBe(renderSafelist(classes));
  }, 60_000);
});
