import type { ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { ChevronDown, ChevronRight, Dumbbell, Target } from "lucide-react";
import ElementPreview from "@/components/partials/common/Charts/ElementPreview";
import { Button } from "@/components/ui/button";
import type { ElementTendencyResponse } from "@/types/stats/elementTendency";
import { RankText, VerdictBadge } from "../parts";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

/** 練習曲の一覧と、目標への追加 */
export function SongListActions({
  needsMoreScores,
  onPractice,
  onImport,
}: {
  needsMoreScores: boolean;
  onPractice: () => void;
  onImport?: () => void;
}) {
  return (
    <Inline gap="md" wrap align="center" justify="end">
      {needsMoreScores && (
        <Text as="p" variant="supporting" marginEnd="auto">
          ☆12のスコアが20曲以上になると、予想スコアが出ます
        </Text>
      )}
      <Button
        size="sm"
        variant="outline"
        borderColor="default"
        onClick={onPractice}
      >
        <Dumbbell className="h-4 w-4" aria-hidden="true" />
        練習曲一覧
      </Button>
      {onImport && (
        <Button size="sm" onClick={onImport}>
          <Target className="h-4 w-4" aria-hidden="true" />
          目標に追加
        </Button>
      )}
    </Inline>
  );
}

function Stat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Stack gap="micro" minWidth="0">
      <Text variant="supporting">{label}</Text>
      <Inline asChild align="center" gap="sm">
        <Text variant="inherit" size="base" weight="bold" color="text">
          {children}
        </Text>
      </Inline>
    </Stack>
  );
}

/** 押すと詳しく見られる値 */
function StatButton({
  onClick,
  ...stat
}: {
  label: string;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <Button
      variant="unstyled"
      radius="control"
      type="button"
      onClick={onClick}
      surface="raised"
      transition="colors"
      hoverBackground="overlay-base"
      display="flex"
      align="center"
      justify="between"
      gap="md"
      paddingX="lg"
      paddingY="md"
      textAlign="left"
      focusOutline="primary"
    >
      <Stat {...stat} />
      <ChevronRight
        className="h-4 w-4 shrink-0 text-bpim-muted"
        aria-hidden="true"
      />
    </Button>
  );
}

interface TendencyDetailViewProps {
  data: ElementTendencyResponse;
  element: ElementId;
  onRanking: () => void;
  onContribution: () => void;
  onPick: () => void;
}

function TendencyDetailView({
  data,
  element,
  onRanking,
  onContribution,
  onPick,
}: TendencyDetailViewProps) {
  const tendency = data.elements.find((e) => e.element === element);
  if (!tendency) return null;
  const { totalBpi, rank, total, verdict, playedCount, songCount } = tendency;
  return (
    <section className="@container rounded-2xl border border-bpim-border bg-bpim-surface">
      <Stack queryDirection="row" queryAlign="stretch" queryAt="3xl" gap="none">
        <Button
          variant="unstyled"
          type="button"
          onClick={onPick}
          aria-haspopup="dialog"
          elementPreviewHost
          radiusTop="prominent"
          queryRadiusStart="prominent"
          queryRadiusTopEnd="none"
          transition="colors"
          hoverBackground="overlay"
          display="flex"
          align="center"
          gap="xl"
          padding="xl"
          textAlign="left"
          focusOutline="primary"
        >
          <ElementPreview element={element} className="h-20" />
          <Stack gap="sm" align="start">
            <Inline asChild align="center" gap="xs">
              <Text variant="inherit" size="base" weight="bold" color="text">
                {ELEMENT_LABELS[element]}
                <ChevronDown
                  className="h-4 w-4 text-bpim-muted"
                  aria-hidden="true"
                />
              </Text>
            </Inline>
            <VerdictBadge verdict={verdict} />
          </Stack>
        </Button>
        <Grid
          borderSide="top"
          queryColumns={3}
          queryAt="3xl"
          queryBorderTop="none"
          queryBorderSide="start"
          queryPaddingX="3xl"
          gap="xl"
          align="center"
          columns={2}
          grow
          border="default"
          padding="xl"
        >
          {playedCount === 0 ? (
            <Stat label="eBPI">-</Stat>
          ) : (
            <StatButton label="eBPI" onClick={onContribution}>
              <Text variant="inherit" family="mono">
                {totalBpi.toFixed(2)}
              </Text>
            </StatButton>
          )}
          {rank === null ? (
            <Stat label="順位">-</Stat>
          ) : (
            <StatButton label="順位" onClick={onRanking}>
              <RankText rank={rank} total={total} />
            </StatButton>
          )}
          <div className="px-3">
            <Stat label="プレー済み">
              {playedCount}/{songCount}曲
            </Stat>
          </div>
        </Grid>
      </Stack>
    </section>
  );
}

export default TendencyDetailView;
