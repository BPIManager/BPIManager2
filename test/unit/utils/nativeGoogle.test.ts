// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { requestAppGoogleIdToken } from "@/utils/common/nativeApp";

const app = (callHandler: () => Promise<unknown>) => {
  window.bpimApp = { googleSignIn: true };
  window.flutter_inappwebview = { callHandler: vi.fn(callHandler) };
};

describe("requestAppGoogleIdToken", () => {
  afterEach(() => {
    delete window.bpimApp;
    delete window.flutter_inappwebview;
  });

  it("アプリの外と、対応前のアプリでは null", async () => {
    expect(await requestAppGoogleIdToken()).toBeNull();
    app(async () => ({ status: "ok", idToken: "t" }));
    window.bpimApp = {};
    expect(await requestAppGoogleIdToken()).toBeNull();
  });

  it("選んだアカウントの ID トークンを返す", async () => {
    app(async () => ({ status: "ok", idToken: "t" }));
    expect(await requestAppGoogleIdToken()).toBe("t");
  });

  it("アプリ側で使えなければ null を返し、ポップアップに任せる", async () => {
    app(async () => ({ status: "unavailable" }));
    expect(await requestAppGoogleIdToken()).toBeNull();
    app(() => Promise.reject(new Error("no handler")));
    expect(await requestAppGoogleIdToken()).toBeNull();
  });

  it("選ばずに閉じたら、小窓を閉じたときと同じ code で reject する", async () => {
    app(async () => ({ status: "canceled" }));
    await expect(requestAppGoogleIdToken()).rejects.toMatchObject({
      code: "auth/popup-closed-by-user",
    });
  });
});
