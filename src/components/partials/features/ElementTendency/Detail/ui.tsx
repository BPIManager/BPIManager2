import type { ReactNode } from "react";
import { ELEMENT_LABELS, type ElementId } from "@bpim/chart-detect";
import { ChevronDown, ChevronRight, Dumbbell, Target } from "lucide-react";
import ElementPreview from "@/components/ui/complex/iidx/element-preview/element-preview";
import { Button } from "@/components/ui/button";
import type {
  ElementTendency,
  ElementTendencyResponse,
} from "@/types/stats/elementTendency";
import { formatBpiGap } from "@/utils/stats/elementTendency";
import { useTranslation } from "@/hooks/common/useTranslation";
import { RankText, SERIES, VerdictBadges, type Series } from "../parts";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex wrap="wrap" align="center" justify="end" gap={2}>
      {needsMoreScores && (
        <Text as="p" mr="auto" textStyle="body" tone="muted">
          ☆12のスコアが20曲以上になると、予想スコアが出ます
        </Text>
      )}
      <Box asChild textStyle="strong">
        <Button size="sm" variant="outline" onClick={onPractice}>
          <Box as={Dumbbell} h={4} w={4} aria-hidden="true" />
          練習曲一覧
        </Button>
      </Box>
      {onImport && (
        <Box asChild textStyle="strong">
          <Button size="sm" onClick={onImport}>
            <Box as={Target} h={4} w={4} aria-hidden="true" />
            目標に追加
          </Button>
        </Box>
      )}
    </Flex>
  );
}

function Stat({
  label,
  sub,
  children,
}: {
  label: ReactNode;
  /** 値の下に添える補足 */
  sub?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Flex minW={0} direction="col" gap={0.5}>
      <Flex as="span" align="center" gap={1} textStyle="body" tone="muted">
        {label}
      </Flex>
      <Flex as="span" align="center" gap={1.5} textStyle="title" tone="default">
        {children}
      </Flex>
      {sub && (
        <Text textStyle="body" tone="muted">
          {sub}
        </Text>
      )}
    </Flex>
  );
}

/** 比較のときの、誰の値かを示す見出し */
function SeriesLabel({ series, name }: { series: Series; name: string }) {
  return (
    <>
      <Box
        as={SERIES[series].icon}
        h={3.5}
        w={3.5}
        shrink={0}
        tone={SERIES[series].paint}
        aria-hidden="true"
      />
      <Text truncate tone={SERIES[series].paint}>
        {name}
      </Text>
      の eBPI
    </>
  );
}

/** 押すと詳しく見られる値 */
function StatButton({
  onClick,
  ...stat
}: {
  label: ReactNode;
  sub?: ReactNode;
  children: ReactNode;
  onClick: () => void;
}) {
  return (
    <Surface
      as="button"
      type="button"
      onClick={onClick}
      variant="tint"
      padding="sm"
      interactive
      display="flex"
      align="center"
      justify="between"
      gap={2}
      textAlign="left"
    >
      <Stat {...stat} />
      <Box
        as={ChevronRight}
        h={4}
        w={4}
        shrink={0}
        tone="muted"
        aria-hidden="true"
      />
    </Surface>
  );
}

/** 比べる相手の同じ傾向 */
export interface TendencyDetailRival {
  tendency: ElementTendency;
  name: string;
}

/** 自分と相手の eBPI・その差・自分の順位 */
function CompareStats({
  tendency,
  rival,
  onRanking,
  onContribution,
}: {
  tendency: ElementTendency;
  rival: TendencyDetailRival;
  onRanking: () => void;
  onContribution: () => void;
}) {
  const { t } = useTranslation();
  const r = rival.tendency;
  const played = (e: ElementTendency) => `${e.playedCount}/${e.songCount}曲`;
  const diff =
    tendency.playedCount > 0 && r.playedCount > 0
      ? tendency.totalBpi - r.totalBpi
      : null;
  const myLabel = <SeriesLabel series="me" name={t("page.rival.me")} />;
  return (
    <Grid
      flex={1}
      cols={{ base: 2, "@3xl": 4 }}
      align="center"
      gap={4}
      pad="lg"
    >
      {tendency.playedCount === 0 ? (
        <Stat label={myLabel} sub={played(tendency)}>
          -
        </Stat>
      ) : (
        <StatButton
          label={myLabel}
          sub={played(tendency)}
          onClick={onContribution}
        >
          <Text numeric>{tendency.totalBpi.toFixed(2)}</Text>
        </StatButton>
      )}
      <Box padX="md">
        <Stat
          label={<SeriesLabel series="rival" name={rival.name} />}
          sub={played(r)}
        >
          <Text numeric>{r.playedCount > 0 ? r.totalBpi.toFixed(2) : "-"}</Text>
        </Stat>
      </Box>
      <Box padX="md">
        <Stat label="差">
          <Text
            numeric
            tone={diff === null ? "muted" : diff >= 0 ? "success" : "danger"}
          >
            {diff === null ? "-" : formatBpiGap(diff)}
          </Text>
        </Stat>
      </Box>
      {tendency.rank === null ? (
        <Stat label="順位">-</Stat>
      ) : (
        <StatButton label="順位" onClick={onRanking}>
          <RankText rank={tendency.rank} total={tendency.total} />
        </StatButton>
      )}
    </Grid>
  );
}

interface TendencyDetailViewProps {
  data: ElementTendencyResponse;
  element: ElementId;
  /** 渡すと、相手の同じ傾向と並べて比べる */
  rival?: TendencyDetailRival;
  onRanking: () => void;
  onContribution: () => void;
  onPick: () => void;
}

function TendencyDetailView({
  data,
  element,
  rival,
  onRanking,
  onContribution,
  onPick,
}: TendencyDetailViewProps) {
  const tendency = data.elements.find((e) => e.element === element);
  if (!tendency) return null;
  const { totalBpi, rank, total, verdict, playedCount, songCount } = tendency;
  return (
    <Box asChild container>
      <DashCard padding="none" as="section">
        <Flex
          direction={{ base: "col", "@3xl": "row" }}
          align={{ "@3xl": "stretch" }}
          rule="betweenFlip"
        >
          <Surface
            as="button"
            type="button"
            onClick={onPick}
            aria-haspopup="dialog"
            variant="ghost"
            padding="lg"
            interactive
            display="flex"
            align="center"
            gap={4}
            textAlign="left"
          >
            <Box asChild h={20}>
              <ElementPreview element={element} />
            </Box>
            <Flex direction="col" align="start" gap={1.5}>
              <Flex
                as="span"
                align="center"
                gap={1}
                textStyle="title"
                tone="default"
              >
                {ELEMENT_LABELS[element]}
                <Box
                  as={ChevronDown}
                  h={4}
                  w={4}
                  tone="muted"
                  aria-hidden="true"
                />
              </Flex>
              <VerdictBadges
                verdict={verdict}
                rival={
                  rival && {
                    verdict: rival.tendency.verdict,
                    name: rival.name,
                  }
                }
              />
            </Flex>
          </Surface>
          {rival ? (
            <CompareStats
              tendency={tendency}
              rival={rival}
              onRanking={onRanking}
              onContribution={onContribution}
            />
          ) : (
            <Grid
              flex={1}
              cols={{ base: 2, "@3xl": 3 }}
              align="center"
              gap={4}
              pad="lg"
            >
              {playedCount === 0 ? (
                <Stat label="eBPI">-</Stat>
              ) : (
                <StatButton label="eBPI" onClick={onContribution}>
                  <Text numeric>{totalBpi.toFixed(2)}</Text>
                </StatButton>
              )}
              {rank === null ? (
                <Stat label="順位">-</Stat>
              ) : (
                <StatButton label="順位" onClick={onRanking}>
                  <RankText rank={rank} total={total} />
                </StatButton>
              )}
              <Box padX="md">
                <Stat label="プレー済み">
                  {playedCount}/{songCount}曲
                </Stat>
              </Box>
            </Grid>
          )}
        </Flex>
      </DashCard>
    </Box>
  );
}

export default TendencyDetailView;
