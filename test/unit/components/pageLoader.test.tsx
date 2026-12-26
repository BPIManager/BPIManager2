// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { PageLoader } from "@/components/ui/loading-spinner";
import { LocaleProvider } from "@/contexts/locale/LocaleContext";

afterEach(cleanup);

describe("PageLoader", () => {
  it("読み上げ用の名前を持ち、4枚のタイルを順にめくる", () => {
    render(
      <LocaleProvider>
        <PageLoader />
      </LocaleProvider>,
    );
    const tiles = Array.from(
      screen.getByRole("status", { name: /\S/ }).children,
    ) as HTMLElement[];
    expect(tiles.map((el) => parseFloat(el.style.animationDelay))).toEqual([
      0, -0.18, -0.54, -0.36,
    ]);
  });
});
