// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import ScoreList from "@/components/ui/complex/list/score-list";
import { songs } from "@/stories/review/score-comparison-fixtures";

afterEach(cleanup);

it("renders both score modes and reports the selected song", () => {
  const onSelect = vi.fn();
  const { rerender } = render(<ScoreList caption="scores" songs={[songs[0]]} onSongSelect={onSelect} renderDetails={() => <span>goal details</span>} />);
  expect(screen.getByText("BPI")).toBeTruthy();
  expect(screen.getByText("goal details")).toBeTruthy();
  fireEvent.click(screen.getByRole("button"));
  expect(onSelect).toHaveBeenCalledWith(songs[0]);
  rerender(<ScoreList caption="scores" mode="rate" songs={[songs[0]]} onSongSelect={onSelect} />);
  expect(screen.getByText("RATE")).toBeTruthy();
  expect(screen.queryByText("BPI")).toBeNull();
});
