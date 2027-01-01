// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
} from "@testing-library/react";
import AppImport from "@/components/partials/shell/AppImport";
import { useIsNativeApp } from "@/hooks/common/useIsNativeApp";
import {
  APP_IMPORT_EVENT,
  startAppImport,
  type AppImportEvent,
} from "@/utils/common/nativeApp";

const m = vi.hoisted(() => ({
  toast: {
    loading: vi.fn(),
    error: vi.fn(),
    info: vi.fn(),
    dismiss: vi.fn(),
  },
  submit: vi.fn(),
  user: { fbUser: null as { uid: string } | null },
}));
vi.mock("react-canvas-confetti/dist/presets/fireworks", () => ({
  default: () => null,
}));
vi.mock("sonner", () => ({ toast: m.toast }));
vi.mock("next/router", () => {
  const router = { events: { on: vi.fn(), off: vi.fn() }, push: vi.fn() };
  return { useRouter: () => router };
});
vi.mock("@/contexts/users/UserContext", () => ({
  useUser: () => ({ ...m.user, refresh: vi.fn() }),
}));
vi.mock("@/services/swr/batches/batchImport", () => ({
  submitBatchImport: m.submit,
}));

const HEADER =
  "バージョン,タイトル,ジャンル,アーティスト,プレー回数," +
  ["BEGINNER", "NORMAL", "HYPER", "ANOTHER", "LEGGENDARIA"]
    .flatMap((d) =>
      [
        "難易度",
        "スコア",
        "PGreat",
        "Great",
        "ミスカウント",
        "クリアタイプ",
        "DJ LEVEL",
      ].map((c) => `${d} ${c}`),
    )
    .join(",") +
  ",最終プレー日時";
const EMPTY = "-,0,0,0,-,NO PLAY,---";
/** assets/scraper.js が作る CSV の形 */
const CSV = `${HEADER}\n-,A,-,-,-,${EMPTY},${EMPTY},${EMPTY},12,2000,900,200,-,HARD CLEAR,AA,${EMPTY},-`;

/** アプリの _notifyWeb と同じ操作。ページが受け取ったら true */
const notify = (detail: AppImportEvent) => {
  let received = false;
  act(() => {
    received = !window.dispatchEvent(
      new CustomEvent(APP_IMPORT_EVENT, { cancelable: true, detail }),
    );
  });
  return received;
};

describe("アプリの裏側での取り込み", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    m.user.fbUser = { uid: "u" };
    m.submit.mockResolvedValue({ updatedBpiCount: 0, updatedAllCount: 0 });
  });
  afterEach(() => {
    cleanup();
    delete window.bpimApp;
    delete window.flutter_inappwebview;
  });

  it("状況を 1 つのトーストで出す", () => {
    render(<AppImport />);
    expect(notify({ type: "connecting" })).toBe(true);
    notify({ type: "progress", level: "☆12", page: 2, songs: 340 });
    expect(m.toast.loading).toHaveBeenLastCalledWith(
      expect.any(String),
      expect.objectContaining({
        id: "app-import",
        description: "☆12（2ページ目）・340曲",
      }),
    );
    notify({ type: "error", reason: "timeout" });
    expect(m.toast.error).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ id: "app-import" }),
    );
  });

  it("届いた CSV を取り込み、終わったらトーストを消す", async () => {
    render(<AppImport />);
    expect(notify({ type: "done", csv: CSV })).toBe(true);
    await waitFor(() =>
      expect(m.toast.dismiss).toHaveBeenCalledWith("app-import"),
    );
    expect(m.submit).toHaveBeenCalledOnce();
    expect(m.submit.mock.calls[0][3].length).toBeGreaterThan(0);
    expect(m.toast.error).not.toHaveBeenCalled();
  });

  it.each([
    ["☆12 の更新", { updatedBpiCount: 3, updatedAllCount: 5 }, 3],
    ["☆10 以下だけの更新", { updatedBpiCount: 0, updatedAllCount: 2 }, 2],
  ])("%s があれば、更新したことをモーダルで出す", async (_, counts, shown) => {
    m.submit.mockResolvedValue({
      ...counts,
      batchId: "b",
      previousTotalBpi: 10,
      newTotalBpi: 10,
    });
    render(<AppImport />);
    notify({ type: "done", csv: CSV });
    await screen.findByText(`${shown} 件のスコアを更新しました`);
    expect(m.toast.info).not.toHaveBeenCalled();
    expect(screen.queryAllByText("今回の更新ログを確認")).toHaveLength(
      counts.updatedBpiCount > 0 ? 1 : 0,
    );
  });

  it("更新のモーダルを閉じたときに、アプリへ伝える", async () => {
    const callHandler = vi.fn().mockResolvedValue(null);
    window.flutter_inappwebview = { callHandler };
    m.submit.mockResolvedValue({ updatedBpiCount: 1, updatedAllCount: 1 });
    render(<AppImport />);
    notify({ type: "done", csv: CSV });
    const close = await screen.findByText("閉じる");
    expect(callHandler).not.toHaveBeenCalled();
    fireEvent.click(close);
    expect(callHandler).toHaveBeenCalledExactlyOnceWith("scoresUpdated");
    expect(screen.queryByText(/件のスコアを更新しました/)).toBeNull();
  });

  it("更新が無ければ、モーダルを出さずトーストで知らせる", async () => {
    render(<AppImport />);
    notify({ type: "done", csv: CSV });
    await waitFor(() => expect(m.toast.info).toHaveBeenCalledOnce());
    expect(screen.queryByText(/件のスコアを更新しました/)).toBeNull();
  });

  it("ログイン前は受け取らず、アプリに任せる", () => {
    m.user.fbUser = null;
    render(<AppImport />);
    expect(notify({ type: "done", csv: CSV })).toBe(false);
  });

  it("対応したアプリの中でだけ、アプリに取得を頼む", () => {
    expect(startAppImport()).toBe(false);
    const callHandler = vi.fn().mockResolvedValue(true);
    window.flutter_inappwebview = { callHandler };
    expect(startAppImport()).toBe(false);
    window.bpimApp = { backgroundImport: true };
    expect(startAppImport()).toBe(true);
    expect(callHandler).toHaveBeenCalledExactlyOnceWith("startImport");
  });

  it("後から差し込まれても、アプリの中だと分かる", () => {
    const { result } = renderHook(useIsNativeApp);
    expect(result.current).toBe(false);
    act(() => {
      window.flutter_inappwebview = { callHandler: vi.fn() };
      window.dispatchEvent(new Event("flutterInAppWebViewPlatformReady"));
    });
    expect(result.current).toBe(true);
  });
});
