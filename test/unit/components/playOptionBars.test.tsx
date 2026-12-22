// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import PlayOptionBars from "@/components/partials/common/Songs/PlayOptionBars";
import type { PlayOptionResult, PlayOptionsBySide } from "@/types/songs/playOptions";

afterEach(cleanup);

const show = (options: PlayOptionResult[]) => {
  const side = { options, recommended: [] };
  render(<PlayOptionBars options={{ "1P": side, "2P": side } satisfies PlayOptionsBySide} />);
};
/** その行の棒（良さ・悪さ）の幅 */
const widths = (option: string) => [...screen.getByText(option).closest("li")!.querySelectorAll<HTMLElement>("[style*=width]")].map((e) => e.style.width);

describe("PlayOptionBars", () => {
  it("並びが決まるオプションは順位、引くオプションは当たり確率、S-RANDOM は難易度を出す", () => {
    show([{ option: "S-RANDOM", tier: "C" }, { option: "MIRROR", topRatio: 0.1 }, { option: "RANDOM", hitRate: 0.1, missRate: 0.2 }]);
    for (const label of ["難易度 C", "上位 10%", "当たり 10%"]) expect(screen.getByText(label)).toBeTruthy();
    expect(widths("RANDOM")).toEqual(["10%", "20%"]);
  });

  it("悪いほうが 0% なら赤い棒を描かず、S-RANDOM は棒を出さない", () => {
    show([{ option: "S-RANDOM", tier: "C" }, { option: "MIRROR", topRatio: 0.1 }]);
    expect(widths("MIRROR")).toEqual(["80%"]);
    expect(widths("S-RANDOM")).toEqual([]);
  });
});
