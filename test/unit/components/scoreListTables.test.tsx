// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";

const router = { query: {} as Record<string, string>, isReady: true, pathname: "/", replace: vi.fn(), push: vi.fn() };
vi.mock("next/router", () => ({ useRouter: () => router }));

const song = (songId: number, title: string, exScore: number | null) => ({
  songId, title, exScore, bpi: exScore ? 10 : null, notes: 1000, difficulty: "ANOTHER", difficultyLevel: 12, clearState: null, releasedVersion: 30,
});
const source = (songs: unknown[] | undefined, error?: Error) => ({ songs, error, isLoading: false, refresh: vi.fn(), currentVersion: "33" });
let played = source([]);
let unplayed = source([]);
const unplayedHook = vi.fn((userId: string | undefined) => (userId ? unplayed : source(undefined)));
vi.mock("@/hooks/table/useUserScores", () => ({ useUserScores: () => played }));
vi.mock("@/hooks/allScores/useAllScores", () => ({ useAllScores: () => played }));
vi.mock("@/hooks/table/useUnplayedScores", () => ({ useUnplayedScores: (u: string) => unplayedHook(u) }));
vi.mock("@/hooks/allScores/useAllUnplayedScores", () => ({ useAllUnplayedScores: (u: string) => unplayedHook(u) }));
const noCompare = { compareData: undefined, compareError: undefined, isCompareLoading: false };
vi.mock("@/hooks/table/useCompareScores", () => ({ useCompareScores: () => noCompare }));
vi.mock("@/hooks/allScores/useAllScoresCompare", () => ({ useAllScoresCompare: () => noCompare }));
vi.mock("@/contexts/users/UserContext", () => ({ useUser: () => ({ fbUser: { uid: "me" } }) }));
vi.mock("@/hooks/users/useProfile", () => ({ useProfile: () => ({ profile: { userName: "相手" } }) }));
vi.mock("@/hooks/songs/useRecommendedPlayOptions", () => ({ useRecommendedPlayOptions: () => ({ items: [], error: undefined, isLoading: false }) }));
vi.mock("@/components/partials/common/Songs/AdvancedFilter/ui", () => ({ default: () => null }));
vi.mock("@/components/partials/common/DashBoard/NoData", () => ({ NoDataAlert: () => <p>NO_DATA</p> }));
vi.mock("@/components/partials/common/Table/ui", () => ({
  default: ({ songs, onSongSelect, metric }: { songs: { songId: number; title: string }[]; onSongSelect: (s: unknown) => void; metric?: string }) => (
    <ul data-metric={metric}>{songs.map((s) => <li key={s.songId}><button onClick={() => onSongSelect(s)}>{s.title}</button></li>)}</ul>
  ),
}));
const detail = vi.fn((_props: Record<string, unknown>): ReactNode => null);
vi.mock("@/components/partials/modal/SongDetail", () => ({ default: (p: Record<string, unknown>) => detail(p) }));

const { default: SongsTable } = await import("@/components/partials/common/Table");
const { default: AllSongsTable } = await import("@/components/partials/features/AllSongs");

beforeEach(() => {
  router.query = {};
  played = source([song(1, "プレイ済みの曲", 1500)]);
  unplayed = source([song(2, "未プレイの曲", null)]);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe.each([
  ["SongsTable", SongsTable, "bpi"],
  ["AllSongsTable", AllSongsTable, "allSongs"],
])("%s", (_name, Table, songDomain) => {
  it("既定では未プレイの曲も加え、プレイ済みだけに絞ると未プレイを取得しない", () => {
    render(<Table userId="me" version="33" />);
    expect(screen.getByText("プレイ済みの曲")).toBeTruthy();
    expect(screen.getByText("未プレイの曲")).toBeTruthy();
    cleanup();
    unplayedHook.mockClear();
    router.query = { isMyPlayed: "true" };
    unplayed = source(undefined, new Error("x"));
    render(<Table userId="me" version="33" />);
    expect(screen.getByText("プレイ済みの曲")).toBeTruthy();
    expect(unplayedHook).toHaveBeenCalledWith(undefined);
  });

  it("保存後は、プレイ済みと未プレイの両方を取り直す", () => {
    render(<Table userId="me" version="33" />);
    fireEvent.click(screen.getByText("プレイ済みの曲"));
    const props = detail.mock.calls.at(-1)![0];
    expect(props).toMatchObject({ songDomain, version: "33", userId: "me" });
    (props.onSaved as () => void)();
    expect(played.refresh).toHaveBeenCalledOnce();
    expect(unplayed.refresh).toHaveBeenCalledOnce();
  });

  it("未プレイの取得に失敗したら、一部だけの一覧は出さない", () => {
    unplayed = source(undefined, new Error("x"));
    render(<Table userId="me" version="33" />);
    expect(screen.queryByText("プレイ済みの曲")).toBeNull();
  });
});

it("SongsTable は、他人の一覧なら相手の名前とスコアの持ち主を詳細へ渡す", () => {
  render(<SongsTable userId="rival" version="33" />);
  fireEvent.click(screen.getByText("プレイ済みの曲"));
  expect(detail.mock.calls.at(-1)![0]).toMatchObject({ scoreOwnerId: "rival", subjectUser: { userId: "rival", userName: "相手" } });
});

it("LEVEL の選択肢は、BPI の一覧では ☆11・12、全曲では ☆1 から出す", () => {
  render(<SongsTable userId="me" version="33" />);
  expect(screen.queryByText("☆1")).toBeNull();
  expect(screen.getByText("☆11")).toBeTruthy();
  cleanup();
  render(<AllSongsTable userId="me" version="33" />);
  expect(screen.getByText("☆1")).toBeTruthy();
});
