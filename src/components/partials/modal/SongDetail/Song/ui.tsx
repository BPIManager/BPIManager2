import { useTranslation } from "@/hooks/common/useTranslation";
import type { ReactNode } from "react";
import PlaySideToggle from "@/components/partials/common/Charts/PlaySideToggle";
import ElementBars from "@/components/partials/common/Songs/ElementBars";
import PlayOptionBars from "@/components/partials/common/Songs/PlayOptionBars";
import type {
  PlayOption,
  PlayOptionsBySide,
  PlaySideKey,
} from "@/types/songs/playOptions";
import type { SongElement } from "@/types/songs/songElements";
import type { PredictedScore } from "@/types/songs/tendency";
import type { PredictedScoreResponse } from "@/types/stats/elementTendency";
import { sharePercent } from "@/utils/songs/chartElements";
import { formatGap } from "@/utils/stats/elementTendency";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

function Section({
  title,
  actions,
  children,
}: {
  title: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Flex as="section" direction="col" gap={3}>
      <Flex align="center" gap={2}>
        <Text as="h3" textStyle="heading" tone="default">
          {title}
        </Text>
        {actions}
      </Flex>
      {children}
    </Flex>
  );
}

const Note = ({ children }: { children: ReactNode }) => (
  <Text as="p" textStyle="body" tone="muted">
    {children}
  </Text>
);

function Value({
  label,
  sub,
  className,
  children,
}: {
  label: string;
  sub?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Flex direction="col" gap={0.5}>
      <Text textStyle="body" tone="muted">
        {label}
      </Text>
      <Text textStyle="title" numeric tone="default" className={className}>
        {children}
      </Text>
      {sub && (
        <Text textStyle="body" tone="muted">
          {sub}
        </Text>
      )}
    </Flex>
  );
}

function Prediction({
  predicted,
  exScore,
}: {
  predicted: PredictedScore;
  exScore: number | null;
}) {
  const { t, tFormat } = useTranslation();
  const gap = exScore === null ? null : predicted.exScore - exScore;
  return (
    <Surface display="flex" padding="lg" direction="col" gap={3}>
      <Grid cols={3} gap={3}>
        <Value
          label={t("songDetail.predict.predicted")}
          sub={
            predicted.bpi === null
              ? undefined
              : `BPI ${predicted.bpi.toFixed(2)}`
          }
        >
          {predicted.exScore}
        </Value>
        <Value label={t("songDetail.predict.current")}>{exScore ?? "-"}</Value>
        <Box asChild tone={gap !== null && gap > 0 ? "primary" : "muted"}>
          <Value label={t("songDetail.predict.gap")}>
            {gap === null ? "-" : formatGap(gap)}
          </Value>
        </Box>
      </Grid>
      <Text as="p" textStyle="body" prose tone="muted">
        {tFormat("songDetail.predict.range", {
          low: predicted.low,
          high: predicted.high,
        })}
      </Text>
    </Surface>
  );
}

interface SongTendencyViewProps {
  song: { songId: number; title: string; difficulty: string };
  level: number;
  elements: SongElement[];
  prediction?: PredictedScoreResponse;
  /** 自分以外の予想を出しているときの、その人の名前 */
  ownerName?: string;
  exScore: number | null;
  /** オプションごとの当たり確率。当たり譜面を作っていない譜面は null */
  playOptions?: PlayOptionsBySide | null;
  /** オプションに高評価を付ける・取り消す。ログインしていなければ渡さない */
  onVoteOption?: (side: PlaySideKey, option: PlayOption, on: boolean) => void;
  /** オプションを押したとき（そのオプションで出る当たり譜面を開く） */
  onSelectOption?: (option: PlayOption) => void;
  /** 要素を押したとき */
  onOpen?: (element: SongElement) => void;
}

/** 予想スコアと、譜面の要素の傾向 */
function SongTendencyView({
  song,
  level,
  elements,
  prediction,
  ownerName,
  exScore,
  playOptions,
  onVoteOption,
  onSelectOption,
  onOpen,
}: SongTendencyViewProps) {
  const { t, tFormat } = useTranslation();
  return (
    <Flex direction="col" gap={6}>
      {(prediction?.predicted || prediction?.needsMoreScores) && (
        <Section
          title={
            ownerName
              ? tFormat("songDetail.predict.titleOwner", { name: ownerName })
              : t("songDetail.predict.title")
          }
        >
          {prediction.predicted ? (
            <Prediction predicted={prediction.predicted} exScore={exScore} />
          ) : (
            <Note>{tFormat("songDetail.predict.needMore", { level })}</Note>
          )}
        </Section>
      )}
      {playOptions && (
        <Section
          title={t("songDetail.options.title")}
          actions={
            <Box asChild ml="auto">
              <PlaySideToggle />
            </Box>
          }
        >
          <PlayOptionBars
            options={playOptions}
            song={song}
            onVote={onVoteOption}
            onSelect={onSelectOption}
          />
        </Section>
      )}
      <Section title={t("songDetail.elements.title")}>
        {elements.some((e) => sharePercent(e.share) > 0) && (
          <Note>{t("songDetail.elements.hint")}</Note>
        )}
        {elements.length === 0 ? (
          <Note>{t("songDetail.elements.notAnalyzed")}</Note>
        ) : (
          <ElementBars elements={elements} songId={song.songId} onOpen={onOpen} />
        )}
      </Section>
    </Flex>
  );
}

export default SongTendencyView;
