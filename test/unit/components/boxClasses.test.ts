import { describe, expect, it } from "vitest";
import { resolveStyleProps } from "@/components/ui/complex/layout/box/classes";

const r = (p: Record<string, unknown>) => resolveStyleProps(p);

describe("resolveStyleProps", () => {
  it("Tailwind の値をそのままクラスにする", () => {
    expect(
      r({
        p: 4,
        gap: 2,
        direction: "col",
        fontSize: "xs",
        fontWeight: "bold",
        color: "bpim-muted",
      }).className,
    ).toBe("p-4 gap-2 flex-col text-xs font-bold text-bpim-muted");
  });
  it("true で裸のクラス、負の値は先頭に - を付ける", () => {
    expect(
      r({ border: true, rounded: true, mt: -1, top: "-1/2", truncate: true })
        .className,
    ).toBe("border rounded -mt-1 -top-1/2 truncate");
  });
  it("画面幅ごとの値と状態ごとの値", () => {
    expect(
      r({
        display: { base: "hidden", md: "flex" },
        cols: { base: 1, md: 3 },
        _hover: { bg: "bpim-overlay/50" },
      }).className,
    ).toBe(
      "hidden md:flex grid-cols-1 md:grid-cols-3 hover:bg-bpim-overlay/50",
    );
  });
  it("[...] は任意の値のクラスにする", () => {
    expect(r({ cols: "[1fr_auto]", maxH: "[60vh]", w: 112.5 }).className).toBe(
      "grid-cols-[1fr_auto] max-h-[60vh] w-112.5",
    );
  });
  it("false・undefined は出さず、style props 以外は rest に残す", () => {
    const out = r({
      p: 2,
      bg: undefined,
      truncate: false,
      onClick: 1,
      "aria-label": "x",
    });
    expect(out.className).toBe("p-2");
    expect(out.rest).toEqual({ onClick: 1, "aria-label": "x" });
  });
});
