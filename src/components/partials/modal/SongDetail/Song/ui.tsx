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
import Text, { type TextColor } from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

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
    <Stack asChild gap="lg">
      <section>
        <Inline gap="md" align="center">
          <Text as="h3" variant="strong">
            {title}
          </Text>
          {actions}
        </Inline>
        {children}
      </section>
    </Stack>
  );
}

const Note = ({ children }: { children: ReactNode }) => (
  <Text as="p" variant="supporting">
    {children}
  </Text>
);

function Value({
  label,
  sub,
  color = "text",
  children,
}: {
  label: string;
  sub?: string;
  color?: TextColor;
  children: ReactNode;
}) {
  return (
    <Stack gap="micro">
      <Text variant="supporting">{label}</Text>
      <Text
        as="span"
        variant="inherit"
        family="mono"
        size="lg"
        weight="black"
        color={color}
      >
        {children}
      </Text>
      {sub && <Text variant="supporting">{sub}</Text>}
    </Stack>
  );
}

function Prediction({
  predicted,
  exScore,
}: {
  predicted: PredictedScore;
  exScore: number | null;
}) {
  const gap = exScore === null ? null : predicted.exScore - exScore;
  return (
    <Stack
      gap="lg"
      radius="lg"
      border="default"
      surface="base"
      paddingX="xl"
      paddingY="lg"
    >
      <Grid gap="lg" columns={3}>
        <Value
          label="予想"
          sub={
            predicted.bpi === null
              ? undefined
              : `BPI ${predicted.bpi.toFixed(2)}`
          }
        >
          {predicted.exScore}
        </Value>
        <Value label="現在">{exScore ?? "-"}</Value>
        <Value
          label="伸びしろ"
          color={gap !== null && gap > 0 ? "primary" : "muted"}
        >
          {gap === null ? "-" : formatGap(gap)}
        </Value>
      </Grid>
      <Text as="p" variant="supporting-relaxed">
        同じ譜面傾向の曲から予測した、到達可能なスコア範囲は{predicted.low}〜
        {predicted.high}です（確度70%）
      </Text>
    </Stack>
  );
}

interface SongTendencyViewProps {
  songId: number;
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
  songId,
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
  return (
    <Stack gap="3xl">
      {(prediction?.predicted || prediction?.needsMoreScores) && (
        <Section
          title={ownerName ? `${ownerName}さんの予想スコア` : "予想スコア"}
        >
          {prediction.predicted ? (
            <Prediction predicted={prediction.predicted} exScore={exScore} />
          ) : (
            <Note>☆{level}のスコアが20曲以上になると、予想スコアが出ます</Note>
          )}
        </Section>
      )}
      {playOptions && (
        <Section
          title="推奨オプション（β）"
          actions={<PlaySideToggle className="ml-auto" />}
        >
          <PlayOptionBars
            options={playOptions}
            onVote={onVoteOption}
            onSelect={onSelectOption}
          />
        </Section>
      )}
      <Section title="譜面の要素">
        {elements.some((e) => sharePercent(e.share) > 0) && (
          <Note>
            各要素をタップすると、その要素が強い譜面の該当箇所を確認できます
          </Note>
        )}
        {elements.length === 0 ? (
          <Note>この譜面はまだ解析していません</Note>
        ) : (
          <ElementBars elements={elements} songId={songId} onOpen={onOpen} />
        )}
      </Section>
    </Stack>
  );
}

export default SongTendencyView;
