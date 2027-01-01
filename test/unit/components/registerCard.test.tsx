// @vitest-environment jsdom
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { latestVersion } from "@/constants/iidx/iidxVersions";

const state = vi.hoisted(() => ({
  clipboard: null as string | null,
  type: "official",
}));
vi.mock("@/utils/common/clipboard", () => ({
  safeClipboardRead: async () => state.clipboard,
}));
vi.mock("@/utils/csv/countSongs", () => ({
  countCsvSongs: (csv: string) =>
    csv.startsWith("CSV") ? { songs: 612, charts: 1204 } : null,
}));
vi.mock("@/utils/csv/detect", () => ({ detectCsvType: () => state.type }));

import RegisterCard from "@/components/partials/features/Dashboard/FirstScore/RegisterCard";

const onStartImport = vi.fn();
const onPaste = vi.fn();
const Card = () => {
  const [csvData, setCsvData] = useState("");
  const [selectedVersion, setSelectedVersion] = useState<string[]>([
    latestVersion,
  ]);
  return (
    <RegisterCard
      onPaste={onPaste}
      score={{
        csvData,
        setCsvData,
        detectedType: "unknown",
        selectedVersion,
        setSelectedVersion,
        isProcessing: false,
        processStatus: "",
        onStartImport: () => onStartImport(csvData, selectedVersion[0]),
      }}
    />
  );
};
const read = () =>
  fireEvent.click(screen.getByText("クリップボードから読み込む"));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  state.type = "official";
});

describe("RegisterCard", () => {
  it("読み取った曲数を見せ、確かめてから登録する", async () => {
    state.clipboard = "CSV-A";
    render(<Card />);
    read();
    await waitFor(() =>
      expect(screen.getByText("読み取れました")).toBeTruthy(),
    );
    expect(onStartImport).not.toHaveBeenCalled();
    fireEvent.click(screen.getByText("この内容で登録する"));
    expect(onStartImport).toHaveBeenCalledWith("CSV-A", latestVersion);
  });

  it("INFINITAS の CSV なら、保存先を INFINITAS にする", async () => {
    state.clipboard = "CSV-I";
    state.type = "infinitas_csv";
    render(<Card />);
    read();
    fireEvent.click(await screen.findByText("この内容で登録する"));
    expect(onStartImport).toHaveBeenCalledWith("CSV-I", "INF");
  });

  it.each([[null], ["ただの文字"]])(
    "読み取れないとき（%s）は、貼り付ける方法へ案内する",
    async (text) => {
      state.clipboard = text;
      render(<Card />);
      read();
      expect(await screen.findByRole("alert")).toBeTruthy();
      fireEvent.click(screen.getByText("貼り付けて登録する"));
      expect(onPaste).toHaveBeenCalled();
    },
  );
});
