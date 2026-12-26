// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import Splash from "@/components/partials/shell/Splash";
import { LocaleProvider } from "@/contexts/locale/LocaleContext";
import { whenVisible } from "@/lib/motion";

const user = { isLoading: true };
vi.mock("@/contexts/users/UserContext", () => ({ useUser: () => user }));

const ui = () => (
  <LocaleProvider>
    <Splash />
  </LocaleProvider>
);
const advance = (ms: number) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
  user.isLoading = true;
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Splash", () => {
  it("読み込みが早く終わっても、決まった時間は覆う", () => {
    user.isLoading = false;
    render(ui());
    advance(1000);
    expect(screen.queryByRole("status")).not.toBeNull();
    expect(document.documentElement.dataset.splash).toBe("");
    advance(100);
    expect(screen.queryByRole("status")).toBeNull();
    expect(document.documentElement.dataset.splash).toBeUndefined();
  });

  it("読み込み中は覆い続け、終わったら開く", () => {
    const view = render(ui());
    advance(3000);
    expect(screen.queryByRole("status")).not.toBeNull();
    user.isLoading = false;
    view.rerender(ui());
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("読み込みが返らなくても、いつまでも覆わない", () => {
    render(ui());
    advance(8000);
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("動きを減らす設定では出さない", () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    render(ui());
    expect(screen.queryByRole("status")).toBeNull();
    expect(document.documentElement.dataset.splash).toBeUndefined();
  });

  it("覆っている間は、画面に入ったグラフも開くまで待つ", () => {
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(private cb: (e: { isIntersecting: boolean }[]) => void) {}
        observe() {
          this.cb([{ isIntersecting: true }]);
        }
        disconnect() {}
      },
    );
    const view = render(ui());
    const play = vi.fn();
    whenVisible(document.body, play);
    expect(play).not.toHaveBeenCalled();
    user.isLoading = false;
    view.rerender(ui());
    advance(1100);
    expect(play).toHaveBeenCalledTimes(1);
  });
});
