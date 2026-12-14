// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import LogFilterSection from "@/components/partials/common/Logs/VersionSelector/ui";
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
