// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { latestVersion } from "@/constants/iidx/iidxVersions";

const { replace, useUser } = vi.hoisted(() => ({
  replace: vi.fn(),
  useUser: vi.fn(),
}));

vi.mock("next/router", () => ({
  useRouter: () => ({ isReady: true, replace }),
}));
vi.mock("@/contexts/users/UserContext", () => ({ useUser }));
vi.mock("@/components/partials/common/Auth/LoginRequired/ui", () => ({
  LoginRequiredCard: () => <div>login</div>,
}));
vi.mock("@/components/ui/loaders", () => ({
  PageLoader: () => <div>loading</div>,
}));

import TendencyShare from "@/components/partials/common/ElementTendency/Share";

describe("TendencyShare", () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it("ログイン中は本人の最新バージョンの傾向ページへ移動する", () => {
    useUser.mockReturnValue({ user: { userId: "u1" }, isLoading: false });
    render(<TendencyShare />);
    expect(replace).toHaveBeenCalledWith(`/users/u1/tendency/${latestVersion}`);
    expect(screen.queryByText("login")).toBeNull();
  });

  it("未ログインならログイン画面を出し、移動しない", () => {
    useUser.mockReturnValue({ user: null, isLoading: false });
    render(<TendencyShare />);
    expect(screen.getByText("login")).toBeTruthy();
    expect(replace).not.toHaveBeenCalled();
  });

  it("認証の確認中はログイン画面を出さない", () => {
    useUser.mockReturnValue({ user: null, isLoading: true });
    render(<TendencyShare />);
    expect(screen.queryByText("login")).toBeNull();
    expect(replace).not.toHaveBeenCalled();
  });
});
