// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import NotificationItem from "@/components/partials/common/Notifications/item";
import { SongRankingListRow } from "@/components/partials/common/Songs/SongRankingListRow";
import StageProgress from "@/components/partials/features/VideoAnalysis/StageProgress";
import FetchErrorState from "@/components/partials/common/ErrorStates/FetchErrorState";
import { songEntries } from "@/stories/review/ranking-fixtures";
import { translations } from "@/lib/i18n/translations";
import RivalCard from "@/components/ui/complex/card/rival-card";

vi.mock("@/components/ui/complex/chart/mini-bpi-radar", () => ({ default: () => null }));

afterEach(cleanup);

it("preserves the score and destination of an overtaken notification", () => {
  render(<NotificationItem n={{ type: "overtaken", timestamp: "2025-01-01T00:00:00Z", senderId: "rival", senderName: "DJ RIVAL", senderImage: null, songTitle: "Test Song", songDifficulty: "ANOTHER", myScore: 2000, rivalScore: 2012 }} />);
  expect(screen.getByRole("link")).toHaveAttribute("href", "/users/rival");
  expect(screen.getByText(/Test Song/)).toBeInTheDocument();
  expect(screen.getByText("2000")).toBeInTheDocument();
  expect(screen.getByText("2012")).toBeInTheDocument();
  expect(screen.getByText("-12")).toBeInTheDocument();
});

it("keeps virtual ranking rows selectable by keyboard while self rows remain inert", () => {
  const onNavigate = vi.fn();
  const props = { rankings: [songEntries[0], songEntries[29]], onNavigate, selfExScore: 3400 };
  const { rerender } = render(<SongRankingListRow {...props} index={0} style={{ height: 48 }} ariaAttributes={{ role: "listitem", "aria-posinset": 1, "aria-setsize": 2 }} />);
  fireEvent.keyDown(screen.getByRole("button"), { key: "Enter" });
  expect(onNavigate).toHaveBeenCalledWith(songEntries[0].userId);
  rerender(<SongRankingListRow {...props} index={1} style={{ height: 48 }} ariaAttributes={{ role: "listitem", "aria-posinset": 2, "aria-setsize": 2 }} />);
  expect(screen.queryByRole("button")).toBeNull();
});

it("shows scan progress and keeps the confirmation controls", () => {
  const { rerender } = render(<StageProgress stage="scan" fileName="video.mp4" progress={{ done: 42, total: 100, thumb: null }} />);
  expect(screen.getByRole("progressbar")).toHaveValue(42);
  expect(screen.getByText("42 / 100")).toBeInTheDocument();
  rerender(<StageProgress stage="confirm" fileName="video.mp4" progress={null}><button>confirm side</button></StageProgress>);
  expect(screen.getByRole("button", { name: "confirm side" })).toBeInTheDocument();
  expect(screen.queryByRole("progressbar")).toBeNull();
});

it("retains status-specific error text and retry", () => {
  const retry = vi.fn();
  render(<FetchErrorState error={{ status: 403 }} onRetry={retry} homeHref="/" />);
  expect(screen.getByText("HTTP 403")).toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: translations["common.error.retry"].ja }));
  expect(retry).toHaveBeenCalledOnce();
  expect(screen.getByRole("link")).toHaveAttribute("href", "/");
});

it("keeps the rival card and its role action independently usable", () => {
  const open = vi.fn();
  const showRole = vi.fn();
  render(<RivalCard player={{ name: "DJ RIVAL", totalBpi: 50, roleBadge: <button onClick={showRole}>role</button> }} comparison={{ radar: {}, viewerRadar: {} }} onOpen={open} />);
  fireEvent.click(screen.getByRole("button", { name: "role" }));
  expect(showRole).toHaveBeenCalledOnce();
  expect(open).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "DJ RIVAL" }));
  expect(open).toHaveBeenCalledOnce();
});
