// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ activity: undefined as unknown, isLoading: true }));
vi.mock("@/hooks/stats/useActivity", () => ({ useActivity: () => state }));
vi.mock("@/contexts/stats/FilterContext", () => ({ useStatsFilter: () => ({ levels: [], diffs: [], version: "34" }) }));
vi.mock("@/components/partials/common/DashBoard/NoData", () => ({ NoDataAlert: () => <p>NO_DATA</p> }));
vi.mock("@/components/partials/common/DashBoard/ActivityCalendar/ui", () => ({ default: () => null }));

import { NoActivityNotice } from "@/components/partials/common/DashBoard/ActivityCalendar";

afterEach(cleanup);

describe("NoActivityNotice", () => {
  it.each([
    ["読み込み中・取得に失敗したとき", undefined, false],
    ["更新が 1 件も無いとき", [], true],
    ["更新があるとき", [{ date: "2026-12-01", count: 1 }], false],
  ])("%s", (_name, activity, shown) => {
    state.activity = activity;
    render(<NoActivityNotice userId="u" />);
    expect(!!screen.queryByText("NO_DATA")).toBe(shown);
  });
});
