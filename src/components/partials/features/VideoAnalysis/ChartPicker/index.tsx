import { useMemo, useState } from "react";
import { useSongCatalog } from "@/hooks/videoAnalysis/useSongCatalog";
import type { ChartRef, TextageSong } from "@/types/videoAnalysis/chart";
import type { SongCandidate } from "@/types/videoAnalysis/title";
import { searchSongs } from "@bpim/textage";
import { DIFFICULTIES } from "@/constants/videoAnalysis/difficulty";
import ChartPickerView from "./ui";

type Props = {
  /** 曲名の読み取りから近い順の候補（検索欄が空のときに出す） */
  candidates: SongCandidate[];
  /** いま選んでいる譜面 */
  current: ChartRef | null;
  /** 動画の判定済みノーツ数（譜面を選ぶ目安） */
  judged: number | null;
  onChoose: (ref: ChartRef) => void;
};

/** textage の全曲から、曲名・アーティストで探して、曲と難易度を選ぶ */
export default function ChartPicker({
  candidates,
  current,
  judged,
  onChoose,
}: Props) {
  const { catalog, error, isLoading } = useSongCatalog();
  const [query, setQuery] = useState("");
  const [song, setSong] = useState<TextageSong | null>(null);

  const songs = useMemo(() => {
    if (!query.trim()) return candidates.map((c) => c.ref.song);
    return catalog ? searchSongs(catalog.index, query) : [];
  }, [query, candidates, catalog]);

  // 選んだ曲にある難易度と、そのレベル（レベル表に無い曲・取得に失敗したときは全難易度を出す）。
  // 取得中は、曲に無い難易度を選べてしまうので出さない
  const levels = song ? catalog?.levels.get(song.tag) : undefined;
  const charts =
    song && (catalog || error)
      ? DIFFICULTIES.filter((d) => !levels || levels[d]).map((d) => ({
          difficulty: d,
          level: levels?.[d] ?? 0,
        }))
      : [];

  return (
    <ChartPickerView
      query={query}
      onQuery={(q) => {
        setQuery(q);
        setSong(null);
      }}
      searching={Boolean(query.trim())}
      loading={isLoading}
      error={error}
      songs={songs}
      song={song}
      onSong={setSong}
      charts={charts}
      current={current}
      judged={judged}
      onChart={(difficulty, level) =>
        song && onChoose({ song, difficulty, level })
      }
    />
  );
}
