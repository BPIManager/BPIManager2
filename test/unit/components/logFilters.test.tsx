// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import LogFilterSection from "@/components/partials/common/Logs/VersionSelector/ui";
import LogsList from "@/components/partials/common/Logs/LogsList";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { translations } from "@/lib/i18n/translations";

const { push } = vi.hoisted(() => ({ push: vi.fn() }));
const pathname = "/users/[userId]/logs/[version]";
const [version, nextVersion] = versionsNonDisabledCollection;
const query = {
  userId: "player",
  version: version.value,
  groupedBy: "lastPlayed",
  granularity: "week",
};

vi.mock("next/router", () => ({
  useRouter: () => ({ pathname, query, push }),
}));

vi.mock("@/hooks/batches/useBatchesList", () => ({
  useBatchesList: () => ({
    logs: [
      { batchId: "a", version: version.value, createdAt: "2026-01-03T12:00:00+09:00", songCount: 6, diff: 2, totalBpi: 12, topScores: [] },
      { batchId: "b", version: version.value, createdAt: "2026-01-03T14:00:00+09:00", songCount: 3, diff: -0.5, totalBpi: 11.5, topScores: [] },
    ],
    isLoading: false,
    isError: false,
  }),
}));

beforeEach(() => {
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", {
    configurable: true,
    value: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
  push.mockClear();
  Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
});

it("changes the log grouping and granularity independently", () => {
  render(<LogFilterSection {...query} />);
  expect(screen.getByRole("radio", { name: translations["logs.groupBy.lastPlayed"].ja })).toBeChecked();
  expect(screen.getByRole("radio", { name: translations["filter.granularity.week"].ja })).toBeChecked();

  fireEvent.click(screen.getByRole("radio", { name: translations["logs.groupBy.createdAt"].ja }));
  expect(push).toHaveBeenLastCalledWith(
    { pathname, query: { ...query, groupedBy: "createdAt" } },
    undefined,
    { shallow: true },
  );

  fireEvent.click(screen.getByRole("radio", { name: translations["filter.granularity.month"].ja }));
  expect(push).toHaveBeenLastCalledWith(
    { pathname, query: { ...query, granularity: "month" } },
    undefined,
    { shallow: true },
  );
});

it("opens another version with the active grouping and granularity", () => {
  render(<LogFilterSection {...query} />);
  fireEvent.keyDown(screen.getByRole("combobox", { name: translations["filter.version"].ja }), { key: "Enter" });
  fireEvent.keyDown(screen.getByRole("option", { name: nextVersion.label }), { key: "Enter" });

  expect(push).toHaveBeenCalledWith(
    { pathname: "/users/player/logs/" + nextVersion.value, query: { groupedBy: "lastPlayed", granularity: "week" } },
    undefined,
    { shallow: true },
  );
});

it("uses the same update count and BPI change in daily and weekly summaries", () => {
  const { rerender } = render(<LogsList {...query} />);
  const weekly = screen.getByRole("link");
  expect(weekly).toHaveAttribute("href", expect.stringContaining("/summary/week/2026-01-03"));
  expect(within(weekly).getByText("9")).toBeInTheDocument();
  expect(within(weekly).getByText("+1.50")).toBeInTheDocument();

  rerender(<LogsList {...query} granularity="day" />);
  expect(screen.getByRole("link", { name: translations["logs.viewDetail"].ja }))
    .toHaveAttribute("href", expect.stringContaining("/summary/2026-01-03"));
  expect(screen.getByText("9")).toBeInTheDocument();
  expect(screen.getByText("+1.50")).toBeInTheDocument();
});
