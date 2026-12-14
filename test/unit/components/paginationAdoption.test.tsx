// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import CustomPagination from "@/components/partials/common/ListControls/Pagination/ui";
import UserPagination from "@/components/partials/common/UserList/pagination";

vi.mock("@/hooks/common/useTranslation", () => ({ useTranslation: () => ({ t: (key: string) => key }) }));
afterEach(cleanup);

it("changes page and page size for a known total", () => {
  const onPageChange = vi.fn();
  const onPageSizeChange = vi.fn();
  render(<CustomPagination count={100} pageSize={20} page={2} onPageChange={onPageChange} onPageSizeChange={onPageSizeChange} />);
  fireEvent.click(screen.getByLabelText("common.pagination.next"));
  expect(onPageChange).toHaveBeenCalledWith(3);
  fireEvent.change(screen.getByLabelText("common.pagination.pageSize"), { target: { value: "all" } });
  expect(onPageSizeChange).toHaveBeenCalledWith(null);
});

it("disables next when user search has no more results", () => {
  render(<UserPagination p={2} hasMore={false} onPageChange={() => {}} />);
  expect((screen.getByLabelText("common.pagination.next") as HTMLButtonElement).disabled).toBe(true);
});
