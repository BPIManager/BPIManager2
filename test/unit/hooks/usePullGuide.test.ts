// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { SPLASH_OPEN_EVENT } from "@/lib/motion";
import { usePullGuide } from "@/hooks/dashboard/usePullGuide";

const m = vi.hoisted(() => ({ user: null as { userId: string } | null }));
vi.mock("@/contexts/users/UserContext", () => ({
  useUser: () => ({ user: m.user }),
}));

const isOpen = () => renderHook(() => usePullGuide()).result.current.isOpen;

beforeEach(() => {
  m.user = { userId: "u1" };
  window.bpimApp = { backgroundImport: true };
  window.flutter_inappwebview = { callHandler: vi.fn() };
});
afterEach(() => {
  cleanup();
  localStorage.clear();
  delete window.bpimApp;
  delete window.flutter_inappwebview;
});

describe("usePullGuide", () => {
  it("裏側で取得できるアプリでは、閉じるまで出し、次からは出さない", () => {
    const { result } = renderHook(() => usePullGuide());
    expect(result.current.isOpen).toBe(true);
    act(() => result.current.close());
    expect(result.current.isOpen).toBe(false);
    expect(isOpen()).toBe(false);
  });

  it("ブラウザでは出さず、引っ張っても見たことにしない", () => {
    delete window.bpimApp;
    delete window.flutter_inappwebview;
    const { result } = renderHook(() => usePullGuide());
    expect(result.current.isOpen).toBe(false);
    act(() => result.current.close());
    expect(localStorage).toHaveLength(0);
  });

  it("裏側で取得できないアプリでは出さない", () => {
    delete window.bpimApp;
    expect(isOpen()).toBe(false);
    window.bpimApp = { backgroundImport: false };
    expect(isOpen()).toBe(false);
  });

  it("読み込み画面が開くまで待つ", () => {
    document.documentElement.dataset.splash = "";
    const { result } = renderHook(() => usePullGuide());
    expect(result.current.isOpen).toBe(false);
    act(() => {
      delete document.documentElement.dataset.splash;
      window.dispatchEvent(new Event(SPLASH_OPEN_EVENT));
    });
    expect(result.current.isOpen).toBe(true);
  });

  it("プロフィールを登録するまでは出さない", () => {
    m.user = null;
    expect(isOpen()).toBe(false);
  });
});
