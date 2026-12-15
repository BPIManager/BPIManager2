// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import CustomPagination, { LocalizedPagination } from "@/components/partials/common/ListControls/Pagination/ui";
import UserPagination from "@/components/partials/common/UserList/pagination";

vi.mock("@/hooks/common/useTranslation", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(HTMLElement.prototype, "scrollIntoView");
});

it("changes page and page size for a known total", () => {
  const onPageChange = vi.fn();
  const onPageSizeChange = vi.fn();
  render(<CustomPagination count={100} pageSize={20} page={2} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />);
  fireEvent.click(screen.getByLabelText("common.pagination.next"));
  expect(onPageChange).toHaveBeenCalledWith(3);
  Object.defineProperty(HTMLElement.prototype, "scrollIntoView", { configurable: true, value: vi.fn() });
  fireEvent.keyDown(screen.getByRole("combobox", { name: "common.pagination.pageSize" }), { key: "Enter" });
  fireEvent.keyDown(screen.getByRole("option", { name: "common.all" }), { key: "Enter" });
  expect(onPageSizeChange).toHaveBeenCalledWith(null);
});

it("disables next when user search has no more results", () => {
  render(<UserPagination p={2} hasMore={false} onPageChange={() => {}} />);
  expect((screen.getByLabelText("common.pagination.next") as HTMLButtonElement).disabled).toBe(true);
});

it("keeps the compact page indicator visible while loading and disables navigation", () => {
  const onPageChange = vi.fn();
  render(<LocalizedPagination variant="compact" page={2} availability={{ totalPages: 3 }} onPageChange={onPageChange} disabled />);
  expect(screen.getByText("2 / 3")).toHaveAttribute("aria-current", "page");
  const next = screen.getByRole("button", { name: "common.pagination.next" });
  expect(next).toBeDisabled();
  fireEvent.click(next);
  expect(onPageChange).not.toHaveBeenCalled();
});
