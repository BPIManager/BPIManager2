// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import LocaleBar from "@/components/partials/common/LocaleBar";
import { LocaleProvider } from "@/contexts/locale/LocaleContext";

const DISMISSED_KEY = "bpim2-locale-modal-dismissed";
const setup = (languages: string[]) => {
  vi.spyOn(navigator, "languages", "get").mockReturnValue(languages);
  return render(
    <LocaleProvider>
      <LocaleBar />
    </LocaleProvider>,
  );
};

describe("LocaleBar", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        disconnect() {}
      },
    );
  });
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("ブラウザが日本語の人には出さない", () => {
    setup(["ja-JP", "en"]);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("一度閉じた人には出さない", () => {
    localStorage.setItem(DISMISSED_KEY, "1");
    setup(["en-US"]);
    expect(screen.queryByRole("region")).toBeNull();
  });

  it("選んだ言語を保存し、次からは出さない", () => {
    setup(["en-US"]);
    fireEvent.click(screen.getByRole("button", { name: "繁體中文" }));
    expect(localStorage.getItem("bpim2-locale")).toBe("zh-TW");
    expect(localStorage.getItem(DISMISSED_KEY)).toBe("1");
  });

  it("閉じると、言語は変えずに次から出さない", () => {
    setup(["ko-KR"]);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(localStorage.getItem("bpim2-locale")).toBeNull();
    expect(localStorage.getItem(DISMISSED_KEY)).toBe("1");
  });
});
