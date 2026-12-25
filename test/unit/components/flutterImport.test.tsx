// @vitest-environment jsdom
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import ScoreImportView from "@/components/partials/features/Import/ScoreView";
import { detectCsvType } from "@/utils/csv/detect";
import { latestVersion } from "@/constants/iidx/iidxVersions";

vi.mock("@/contexts/users/UserContext", () => ({
  useUser: () => ({ user: null, fbUser: null }),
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
const EMPTY = "0,0,0,0,---,NO PLAY,---";
const CSV = `${HEADER}\n1st style,A,G,X,1,${EMPTY},${EMPTY},${EMPTY},12,2000,900,200,10,HARD CLEAR,AA,${EMPTY},2026-12-01 12:00`;

const onStart = vi.fn();
const Page = () => {
  const [csv, setCsv] = useState("");
  return (
    <ScoreImportView
      csvData={csv}
      setCsvData={setCsv}
      detectedType={detectCsvType(csv)}
      selectedVersion={[latestVersion]}
      setSelectedVersion={() => {}}
      isProcessing={false}
      processStatus=""
      onStartImport={() => onStart(csv)}
    />
  );
};

/** BPIM2-Flutter の lib/screens/home_screen.dart が /import で実行するのと同じ操作 */
const runAppScript = (csv: string): string => {
  const ta = document.querySelector<HTMLTextAreaElement>("textarea#csv-data");
  if (!ta) return "ERROR: textarea#csv-data not found";
  Object.getOwnPropertyDescriptor(
    window.HTMLTextAreaElement.prototype,
    "value",
  )!.set!.call(ta, csv);
  ta.dispatchEvent(new Event("input", { bubbles: true }));
  ta.dispatchEvent(new Event("change", { bubbles: true }));
  const btn = Array.from(document.querySelectorAll("button")).find((b) =>
    b.textContent.trim().includes("インポートを開始"),
  );
  if (!btn) return "ERROR: button not found";
  btn.click();
  return "OK";
};

describe("BPIM2-Flutter からの取り込み", () => {
  beforeEach(() => {
    onStart.mockClear();
    vi.stubGlobal("matchMedia", () => ({
      matches: false,
      addEventListener: () => {},
      removeEventListener: () => {},
    }));
  });
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("アプリが入れた CSV で、そのまま取り込みが始まる", () => {
    render(<Page />);
    // act の中では描画が後回しになるので、アプリと同じく外で操作する
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", false);
    const result = runAppScript(CSV);
    vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
    act(() => {});
    expect(result).toBe("OK");
    expect(onStart).toHaveBeenCalledExactlyOnceWith(CSV);
  });
});
