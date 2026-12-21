"use client";

import { SongWithScore } from "@/types/songs/score";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "@/hooks/common/useTranslation";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import dayjs from "@/lib/dayjs";
import type { ArenaAverages } from "@/types/songs/arenaAverages";
import { BPIChart } from "./BPIChart";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

export interface ChartDataPoint {
  label: string;
  /** ツールチップ表示名（未指定なら label） */
  name?: string;
  count: number;
  bpi: number;
  /** 自分 / 比較対象のバー。未指定は目標BPIの基準バー */
  kind?: "you" | "target";
  color?: string;
  /** X軸に出す短縮表記 */
  tick?: string;
}

interface StatsTabViewProps {
  song: SongWithScore;
  chartData: ChartDataPoint[];
  maxScore: number;
  refScore?: number;
  refLabel?: string;
  selectedRef: string;
  onSelectedRefChange: (value: string) => void;
  arenaAverages: ArenaAverages | null;
}

export const StatsTabView = ({
  song,
  chartData,
  maxScore,
  refScore,
  refLabel,
  selectedRef,
  onSelectedRefChange,
  arenaAverages,
}: StatsTabViewProps) => {
  const { t, tFormat } = useTranslation();

  return (
    <>
      <Flex align="center" justify="end" padX="xs" gap={2} padT="sm">
        <Text textStyle="label" tone="muted">
          {t("songDetail.stats.compare")}
        </Text>
        <Select value={selectedRef} onValueChange={onSelectedRefChange}>
          <Box asChild h={6} w={30} textStyle="caption" padX="sm">
            <SelectTrigger>
              <SelectValue placeholder="-" />
            </SelectTrigger>
          </Box>
          <SelectContent>
            <Box asChild textStyle="body" tone="muted">
              <SelectItem value="none">{t("songDetail.stats.hide")}</SelectItem>
            </Box>
            {["A1", "A2", "A3", "A4", "A5"].map((rank) => (
              <Box asChild key={rank} textStyle="body">
                <SelectItem value={rank} disabled={!arenaAverages}>
                  {tFormat("songDetail.stats.rankAvg", { rank })}
                </SelectItem>
              </Box>
            ))}
            <Box asChild textStyle="body">
              <SelectItem value="rival-avg">
                {t("songDetail.stats.rivalAvg")}
              </SelectItem>
            </Box>
            <Box asChild textStyle="body">
              <SelectItem value="rival-top">
                {t("songDetail.stats.rivalTop")}
              </SelectItem>
            </Box>
            <Box asChild textStyle="body">
              <SelectItem value="personal-best">
                {t("songDetail.stats.personalBest")}
              </SelectItem>
            </Box>
          </SelectContent>
        </Select>
      </Flex>

      <BPIChart
        key={song.songId}
        data={chartData}
        maxScore={maxScore}
        song={song}
        refScore={refScore}
        refLabel={refLabel}
      />

      <Surface padding="lg">
        <Flex direction="col" gap={3}>
          <Flex align="center" justify="between">
            <Text textStyle="bodyStrong" tone="muted">
              Notes / Max
            </Text>
            <Text textStyle="heading" numeric tone="default">
              {song.notes} / {song.notes * 2}
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Text textStyle="bodyStrong" tone="muted">
              WR
            </Text>
            <Text textStyle="heading" numeric tone="default">
              {song.wrScore ?? 0}
              <Text tone="muted">
                {" / "}
                {Number(((song.wrScore ?? 0) / (song.notes * 2)) * 100).toFixed(
                  2,
                )}{" "}
                %
              </Text>
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Text textStyle="bodyStrong" tone="muted">
              {t("songDetail.stats.scoreAvg")}
            </Text>
            <Text textStyle="heading" numeric tone="default">
              {song.kaidenAvg ?? 0}
              <Text tone="muted">
                {" / "}
                {Number(
                  ((song.kaidenAvg ?? 0) / (song.notes * 2)) * 100,
                ).toFixed(2)}{" "}
                %
              </Text>
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Text textStyle="bodyStrong" tone="muted">
              {t("songDetail.stats.coef")}
            </Text>
            <Text textStyle="heading" numeric tone="default">
              {song.coef ?? -1}
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Flex
              as="span"
              align="center"
              gap={1}
              textStyle="bodyStrong"
              tone="muted"
            >
              {t("newBpi.params.mu.label")}
              <HelpTooltip label={t("newBpi.params.mu.label")}>
                {t("newBpi.params.mu.hint")}
              </HelpTooltip>
            </Flex>
            <Text textStyle="heading" numeric tone="default">
              {song.mu !== null && song.mu !== undefined
                ? song.mu.toFixed(4)
                : "—"}
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Flex
              as="span"
              align="center"
              gap={1}
              textStyle="bodyStrong"
              tone="muted"
            >
              {t("newBpi.params.sigma.label")}
              <HelpTooltip label={t("newBpi.params.sigma.label")}>
                {t("newBpi.params.sigma.hint")}
              </HelpTooltip>
            </Flex>
            <Text textStyle="heading" numeric tone="default">
              {song.sigma !== null && song.sigma !== undefined
                ? song.sigma.toFixed(4)
                : "—"}
            </Text>
          </Flex>
          <Separator />
          <Flex align="center" justify="between">
            <Text textStyle="bodyStrong" tone="muted">
              {t("songDetail.stats.option")}
            </Text>
            <Text textStyle="heading" numeric tone="default">
              {song.useOption ?? "-"}
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Text textStyle="bodyStrong" tone="muted">
              {t("songDetail.stats.lamp")}
            </Text>
            <Text textStyle="heading" numeric tone="default">
              {song.clearState || "NO PLAY"}
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Text textStyle="bodyStrong" tone="muted">
              BP
            </Text>
            <Text textStyle="heading" numeric tone="danger">
              {song.missCount ?? "-"}
            </Text>
          </Flex>
          {song.scoreAt && (
            <Flex align="center" justify="between">
              <Text textStyle="bodyStrong" tone="muted">
                {t("songDetail.stats.updated")}
              </Text>
              <Text textStyle="heading" numeric>
                {dayjs(song.scoreAt).format("YYYY/MM/DD HH:mm")} (
                {dayjs(song.scoreAt).fromNow()})
              </Text>
            </Flex>
          )}
        </Flex>
      </Surface>
    </>
  );
};
