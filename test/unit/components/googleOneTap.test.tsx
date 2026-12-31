// @vitest-environment jsdom
import { cleanup, render, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({
  user: { fbUser: null as unknown, isLoading: false },
  pathname: "/",
  signIn: vi.fn(async () => {}),
}));
vi.mock("@/contexts/users/UserContext", () => ({ useUser: () => state.user }));
vi.mock("next/router", () => ({
  useRouter: () => ({ pathname: state.pathname }),
}));
vi.mock("@/lib/firebase/auth", () => ({
  authActions: { signInWithGoogleIdToken: state.signIn },
}));

const id = { initialize: vi.fn(), prompt: vi.fn(), cancel: vi.fn() };
const scripts = () =>
  document.head.querySelectorAll('script[src*="accounts.google.com"]');

const mount = async () => {
  vi.resetModules();
  const { default: GoogleOneTap } =
    await import("@/components/partials/common/Auth/GoogleOneTap");
  const view = render(<GoogleOneTap />);
  scripts().forEach((s) => s.dispatchEvent(new Event("load")));
  return { ...view, again: () => view.rerender(<GoogleOneTap />) };
};
const remember = (...providers: string[]) =>
  localStorage.setItem(
    "bpim2_remembered_accounts_v1",
    JSON.stringify(providers.map((provider) => ({ provider }))),
  );

describe("GoogleOneTap", () => {
  beforeEach(() => {
    window.google = { accounts: { id } };
  });
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
    localStorage.clear();
    document.head.innerHTML = "";
    delete window.google;
    delete window.bpimApp;
    state.user = { fbUser: null, isLoading: false };
    state.pathname = "/";
  });

  it("ログインしていなければ出し、選んだアカウントでログインする", async () => {
    await mount();
    await waitFor(() => expect(id.prompt).toHaveBeenCalledTimes(1));
    id.initialize.mock.calls[0][0].callback({ credential: "token" });
    expect(state.signIn).toHaveBeenCalledWith("token");
  });

  it("ログインしたら閉じる", async () => {
    const view = await mount();
    await waitFor(() => expect(id.prompt).toHaveBeenCalled());
    state.user = { fbUser: { uid: "u" }, isLoading: false };
    view.again();
    expect(id.cancel).toHaveBeenCalled();
  });

  it.each([
    ["ログイン済み", () => (state.user.fbUser = { uid: "u" })],
    ["ログイン状態の確認中", () => (state.user.isLoading = true)],
    ["メールのリンクでログイン中", () => (state.pathname = "/auth/email-link")],
    ["アプリの中", () => (window.bpimApp = {})],
    ["X だけを使っている端末", () => remember("twitter.com")],
  ])("%sなら出さない", async (_, arrange) => {
    arrange();
    await mount();
    expect(scripts()).toHaveLength(0);
  });

  it("Google を使ったことのある端末では出す", async () => {
    remember("twitter.com", "google.com");
    await mount();
    await waitFor(() => expect(id.prompt).toHaveBeenCalled());
  });
});
