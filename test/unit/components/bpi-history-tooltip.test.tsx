import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { HistoryTooltip } from "@/components/ui/complex/chart/bpi-history-tooltip";

vi.mock("@/hooks/common/useTranslation", () => ({
  useTranslation: () => ({
    t: (key: string) => ({
      "dashboard.bpiHistory.totalBpi": "総合BPI",
      "dashboard.bpiHistory.cumulative": "累計",
      "dashboard.bpiHistory.diff": "差分",
      "dashboard.songUnit": "曲",
    })[key] ?? key,
  }),
}));

describe("BPI history tooltip", () => {
  it("shows cumulative data and each updated song's score and BPI changes", () => {
    const html = renderToStaticMarkup(
      <HistoryTooltip active label="2025-12-14" activityLabel="プレー数" payload={[{ payload: {
        date: "2025-12-14", myBpi: 43.21, count: 205, activityCount: 24, updateCount: 2,
        updatedSongs: [
          { title: "Sample Song [A]", prevExScore: 2300, newExScore: 2350, prevBpi: 40.1, newBpi: 42.3 },
          { title: "New Song [A]", prevExScore: null, newExScore: 2100, prevBpi: null, newBpi: 38.5 },
        ],
      } }]} />,
    );
    for (const value of ["2025-12-14", "43.21", "205", "24", "UPDATED: 2 items", "Sample Song [A]", "2300", "2350", "40.10", "42.30", "+2.20", "New Song [A]", "2100", "38.50"]) {
      expect(html).toContain(value);
    }
  });

  it("shows both players and their BPI difference in comparison mode", () => {
    const html = renderToStaticMarkup(
      <HistoryTooltip active label="2025-12-14" myName="自分" rivalName="ライバル" payload={[{ payload: {
        date: "2025-12-14", myBpi: 43.21, rivalBpi: 40.1, updateCount: 0,
      } }]} />,
    );
    for (const value of ["自分", "ライバル", "43.21", "40.10", "差分", "+3.11"]) {
      expect(html).toContain(value);
    }
  });
});
