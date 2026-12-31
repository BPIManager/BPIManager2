// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SPLASH_OPEN_EVENT } from "@/lib/motion";

const state = vi.hoisted(() => ({
  user: null as unknown,
  fbUser: { uid: "u" } as unknown,
  isLoading: false,
  error: undefined as unknown,
  versions: undefined as string[] | undefined,
  pathname: "/",
  asked: vi.fn(),
}));
vi.mock("@/contexts/users/UserContext", () => ({ useUser: () => state }));
vi.mock("next/router", () => ({
  useRouter: () => ({ pathname: state.pathname }),
}));
vi.mock("next/dynamic", async () => {
  const { default: Intro } = await import("@/components/partials/modal/Intro");
  return { default: () => Intro };
});
vi.mock("@/hooks/scores/useScoredVersions", () => ({
  useScoredVersions: (id?: string) => {
    state.asked(id);
    return { versions: id ? state.versions : undefined };
  },
}));
vi.mock("@/components/partials/modal/AccountSettings", () => ({
  default: () => <p>PROFILE</p>,
}));
vi.mock("@/components/partials/modal/Intro", () => ({
  default: ({
    open,
    toProfile,
    onDone,
  }: {
    open: boolean;
    toProfile: boolean;
    onDone: () => void;
  }) =>
    open ? (
      <button onClick={onDone}>{toProfile ? "TO_PROFILE" : "START"}</button>
    ) : null,
}));

import Onboarding from "@/components/partials/shell/Onboarding";

const SEEN = "bpim2_intro_seen";
const intro = () => screen.queryByRole("button");
const profile = () => screen.queryByText("PROFILE");

describe("Onboarding", () => {
  beforeEach(() => {
    Object.assign(state, {
      user: null,
      fbUser: { uid: "u" },
      isLoading: false,
      error: undefined,
      versions: undefined,
      pathname: "/",
    });
  });
  afterEach(() => {
    cleanup();
    localStorage.clear();
    delete document.documentElement.dataset.splash;
    vi.clearAllMocks();
  });

  it("登録前の人には、紹介のあとにプロフィールの入力を出し、次からは紹介を出さない", () => {
    render(<Onboarding />);
    expect(profile()).toBeNull();
    fireEvent.click(screen.getByText("TO_PROFILE"));
    expect(intro()).toBeNull();
    expect(profile()).not.toBeNull();

    cleanup();
    render(<Onboarding />);
    expect(intro()).toBeNull();
    expect(profile()).not.toBeNull();
  });

  it("登録済みでも、スコアが 1 件も無ければ出す", () => {
    state.user = { userId: "u" };
    state.versions = [];
    render(<Onboarding />);
    expect(screen.queryByText("START")).not.toBeNull();
  });

  it("スコアのある人には出さず、次からは調べない", () => {
    state.user = { userId: "u" };
    state.versions = ["33"];
    render(<Onboarding />);
    expect(intro()).toBeNull();
    expect(localStorage.getItem(SEEN)).toBe("1");

    cleanup();
    state.asked.mockClear();
    render(<Onboarding />);
    expect(state.asked).not.toHaveBeenCalledWith("u");
  });

  it.each([
    ["ログインしていない", { fbUser: null }],
    ["ログインの確認中", { isLoading: true }],
    ["ユーザー情報の取得に失敗した", { error: new Error("500") }],
    ["スコアの有無を取得中", { user: { userId: "u" } }],
    [
      "登録済みの人がダッシュボード以外にいる",
      { user: { userId: "u" }, versions: [], pathname: "/import" },
    ],
  ])("%sときは出さない", (_, override) => {
    Object.assign(state, override);
    render(<Onboarding />);
    expect(intro()).toBeNull();
    expect(localStorage.getItem(SEEN)).toBeNull();
  });

  it("読み込み画面が開くまで待つ", () => {
    document.documentElement.dataset.splash = "";
    render(<Onboarding />);
    expect(intro()).toBeNull();
    expect(profile()).toBeNull();
    act(() => {
      delete document.documentElement.dataset.splash;
      window.dispatchEvent(new Event(SPLASH_OPEN_EVENT));
    });
    expect(intro()).not.toBeNull();
  });
});
