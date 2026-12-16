import type { ReactNode } from "react";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";
import { getDJRank } from "@/utils/songs/djRank";
import { clickableProps } from "@/utils/common/clickableProps";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import LampBar from "@/components/ui/complex/iidx/lamp-bar/lamp-bar";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
import type { Dim } from "@/components/ui/complex/layout/box/rule";

/** 前との差。増えたら緑の上向き、減ったら赤の下向き、同じなら 0 */
export const DiffBadge = ({
  diff,
  unit = "",
}: {
  diff: number | undefined | null;
  unit?: "" | "bpi";
}) => {
  if (diff === undefined || diff === null) return null;
  const Icon = diff > 0 ? TrendingUp : diff < 0 ? TrendingDown : Minus;
  const tone = diff > 0 ? "success" : diff < 0 ? "danger" : "muted";
  const value = unit === "bpi" ? diff.toFixed(2) : diff;
  return (
    <Flex as="span" align="center" gap={0.5} textStyle="label" tone={tone}>
      <Box as={Icon} h={2.5} w={2.5} />
      {diff > 0 ? `+${value}` : value}
    </Flex>
  );
};

/** 現在ランクからの超過分（例: AAA+12）と次ランクまでの不足分（例: MAX-34）を並べる */
const DjRankLabels = ({
  exScore,
  maxScore,
}: {
  exScore: number;
  maxScore: number;
}) => (
  <>
    {(["current", "next"] as const).map((mode) => (
      <Text
        key={mode}
        textStyle="caption"
        numeric
        tone="default"
        whitespace="nowrap"
        display={{ "max-[340px]": mode === "next" ? "hidden" : undefined }}
      >
        {getDJRank(exScore, maxScore, { mode, output: "label" })}
        <Text ml={0.5} tone="muted">
          {getDJRank(exScore, maxScore, { mode, output: "value" })}
        </Text>
      </Text>
    ))}
  </>
);

export interface ScoreRowColumn {
  label: string;
  value: ReactNode;
  /** 値の下に出す前回の値・差分等 */
  extra?: ReactNode;
}

interface ScoreRowProps {
  title: string;
  difficulty: string;
  difficultyLevel: string | number;
  clearState?: string | null;
  exScore: number | null;
  /** ノーツ数。0 や不明のときは DJ RANK を出さない */
  notes: number;
  /** 右に並べる値（EX・BPI・Rate 等） */
  columns: ScoreRowColumn[];
  dim?: Dim;
  onClick: () => void;
  /** 行の下に足す目標の進み具合・要素の強さ等 */
  children?: ReactNode;
}

/** 楽曲一覧の 1 曲。左端にランプの線、曲名と難易度・DJ RANK、右に値の列 */
export default function ScoreRow({
  title,
  difficulty,
  difficultyLevel,
  clearState,
  exScore,
  notes,
  columns,
  dim,
  onClick,
  children,
}: ScoreRowProps) {
  return (
    <Surface
      {...clickableProps(onClick)}
      position="relative"
      w="full"
      overflow="hidden"
      variant="plain"
      interactive
      dim={dim}
    >
      <LampBar clearState={clearState} />
      <Grid cols="[1fr_auto]">
        <Flex align="center" padL="lg" padR="md" padY="sm" minW={0}>
          <Flex direction="col" gap={0.5} w="full">
            <Text as="h3" textStyle="heading" tone="default" truncate>
              {title}
            </Text>
            <Box
              display={{ base: "flex", sm: "grid" }}
              align="center"
              gap={{ base: 1.5, sm: 2 }}
              cols={{ sm: "[32px_12px_70px_70px]" }}
            >
              <DifficultyChip difficulty={difficulty} shape="level">
                {difficultyLevel}
              </DifficultyChip>
              <Text
                shrink={0}
                textStyle="bodyStrong"
                tone="muted"
                textAlign={{ sm: "center" }}
              >
                {difficulty.charAt(0)}
              </Text>
              {exScore !== null && notes > 0 && (
                <DjRankLabels exScore={exScore} maxScore={notes * 2} />
              )}
            </Box>
          </Flex>
        </Flex>
        <Flex align="center" pad={{ base: "sm", lg: "lg" }} shrink={0}>
          <Flex align="end" gap={3} numeric>
            {columns.map((c) => (
              <Flex
                key={c.label}
                gap={0.5}
                direction="col"
                align="end"
                minW={13}
              >
                <Text textStyle="caption" tone="muted">
                  {c.label}
                </Text>
                <Text textStyle="heading" tone="default">
                  {c.value}
                </Text>
                {c.extra}
              </Flex>
            ))}
          </Flex>
        </Flex>
      </Grid>
      {children}
    </Surface>
  );
}
