// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { ComponentProps } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import PlayOptionBars from "@/components/partials/common/Songs/PlayOptionBars";
import type { PlayOptionResult, PlayOptionsBySide } from "@/types/songs/playOptions";

beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() }));
});
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

const show = (options: PlayOptionResult[], props: Omit<ComponentProps<typeof PlayOptionBars>, "options"> = {}) => {
  const side = { options, recommended: [] };
  render(<PlayOptionBars options={{ "1P": side, "2P": side } satisfies PlayOptionsBySide} {...props} />);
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

  it("S-RANDOM を押すと難易度表を開き、見ている譜面を目立たせる。並びの絞り込みは呼ばない", () => {
    const onSelect = vi.fn();
    show([{ option: "S-RANDOM", tier: "C" }], { onSelect, song: { title: "GRID KNIGHT", difficulty: "LEGGENDARIA" } });
    fireEvent.click(screen.getByText("難易度 C"));
    expect(screen.getByRole("dialog", { name: "S-RANDOM 難易度表" })).toBeTruthy();
    const current = screen.getAllByRole("listitem", { hidden: true }).filter((li) => li.getAttribute("aria-current"));
    expect(current.map((li) => li.textContent)).toEqual(["GRID KNIGHT [L]"]);
    expect(onSelect).not.toHaveBeenCalled();
  });

  it("ほかのオプションは onSelect があるときだけ押せる", () => {
    const onSelect = vi.fn();
    show([{ option: "MIRROR", topRatio: 0.1 }], { onSelect });
    fireEvent.click(screen.getByText("MIRROR"));
    expect(onSelect).toHaveBeenCalledWith("MIRROR");
    cleanup();
    show([{ option: "MIRROR", topRatio: 0.1 }]);
    expect(screen.getByText("MIRROR").closest("button")!.disabled).toBe(true);
  });
});
