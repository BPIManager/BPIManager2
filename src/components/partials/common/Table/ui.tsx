import { SongWithScore } from "@/types/songs/score";
import { RefObject } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SongGoalProgress } from "@/components/partials/common/OptimizerGoalCard/SongGoalProgress";
import { nextTargetOf, type NextTargetSetting } from "@/utils/songs/nextTarget";
import { useNextTarget } from "@/hooks/songs/useNextTarget";
import SongTendencyBar from "@/components/ui/complex/iidx/song-tendency-bar/song-tendency-bar";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import ScoreRow, {
  type ScoreRowColumn,
} from "@/components/ui/complex/iidx/score-row/score-row";
import Delta from "@/components/ui/complex/data/delta/delta";

/** 右の列に出す値。BPI の無い☆10以下を含む一覧では rate（理論値に対する EX の割合）を出す */
export type SongListMetric = "bpi" | "rate";

/** 前のバージョンの値と差。前の記録が無ければその旨だけを出す */
const PrevValue = ({
  prev,
  diff,
  unit,
}: {
  prev: string | number | null | undefined;
  diff: number | undefined;
  unit?: "bpi";
}) => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" align="end">
      <Text textStyle="caption" tone="muted">
        {t("table.prevLabel")}
        {prev ?? t("table.noData")}
      </Text>
      {prev != null && diff != null && (
        <Delta value={diff} digits={unit === "bpi" ? 2 : 0} />
      )}
    </Flex>
  );
};

/** 比較していないときは、伸びた分だけを緑で出す */
const Gain = ({
  diff,
  digits,
}: {
  diff: number | undefined;
  digits?: number;
}) =>
  diff !== undefined && diff > 0 ? (
    <Text textStyle="label" tone="success">
      +{digits !== undefined ? diff.toFixed(digits) : diff}
    </Text>
  ) : null;

const songColumns = (
  song: SongWithScore,
  showCompare: boolean,
  metric: SongListMetric,
): ScoreRowColumn[] => {
  const ex: ScoreRowColumn = {
    label: "EX",
    value: song.exScore ?? "---",
    extra: showCompare ? (
      <PrevValue prev={song.rival?.exScore} diff={song.exDiff} />
    ) : (
      <Gain diff={song.exDiff} />
    ),
  };
  if (metric === "rate") {
    return [
      ex,
      {
        label: "Rate",
        lead: true,
        value:
          song.exScore !== null && song.notes > 0
            ? `${((song.exScore / (song.notes * 2)) * 100).toFixed(1)}%`
            : "---",
      },
    ];
  }
  return [
    ex,
    {
      label: "BPI",
      lead: true,
      value: song.bpi != null ? song.bpi.toFixed(2) : "---",
      extra: showCompare ? (
        <PrevValue
          prev={song.rival?.bpi?.toFixed(2)}
          diff={song.bpiDiff}
          unit="bpi"
        />
      ) : (
        <Gain diff={song.bpiDiff} digits={2} />
      ),
    },
  ];
};

const SongItem = ({
  song,
  compareVersion,
  metric,
  target,
  onClick,
}: {
  song: SongWithScore;
  compareVersion?: string;
  metric: SongListMetric;
  target: NextTargetSetting;
  onClick: () => void;
}) => {
  const showCompare =
    !!compareVersion &&
    compareVersion !== "none" &&
    song.rival !== undefined &&
    song.rival !== null;

  return (
    <ScoreRow
      title={song.title}
      difficulty={song.difficulty}
      difficultyLevel={song.difficultyLevel}
      clearState={song.clearState}
      exScore={song.exScore !== null ? Number(song.exScore) : null}
      notes={song.notes}
      target={
        song.exScore !== null
          ? nextTargetOf(Number(song.exScore), song.bpi, song, target)
          : null
      }
      columns={songColumns(song, showCompare, metric)}
      dim={song.tendency && song.exScore === null ? "medium" : undefined}
      onClick={onClick}
    >
      {song.goal && <SongGoalProgress goal={song.goal} />}
      {song.tendency && (
        <SongTendencyBar tendency={song.tendency} exScore={song.exScore} />
      )}
    </ScoreRow>
  );
};

const SongList = ({
  songs,
  compareVersion,
  metric = "bpi",
  onSongSelect,
  listRef,
}: {
  songs: SongWithScore[];
  compareVersion?: string;
  metric?: SongListMetric;
  onSongSelect: (s: SongWithScore) => void;
  listRef?: RefObject<HTMLDivElement | null>;
}) => {
  const target = useNextTarget(metric === "rate" ? "all" : "bpi");
  return (
    <Flex container w="full" pad="sm" direction="col" gap={2} ref={listRef}>
      {songs.map((song) => (
        <SongItem
          key={`${song.songId}-${song.difficulty}-${song.areaId ?? ""}`}
          song={song}
          compareVersion={compareVersion}
          metric={metric}
          target={target}
          onClick={() => onSongSelect(song)}
        />
      ))}
    </Flex>
  );
};

export default SongList;
