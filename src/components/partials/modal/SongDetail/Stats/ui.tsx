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
  const { t } = useTranslation();

  return (
    <>
      <Flex align="center" justify="end" px={1} gap={2} pt={2}>
        <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
          比較
        </Text>
        <Select value={selectedRef} onValueChange={onSelectedRefChange}>
          <Box asChild h={6} w={30} fontSize="2xs" px={2} py={0}>
            <SelectTrigger>
              <SelectValue placeholder="-" />
            </SelectTrigger>
          </Box>
          <SelectContent>
            <Box asChild fontSize="xs" color="bpim-muted">
              <SelectItem value="none">非表示</SelectItem>
            </Box>
            {["A1", "A2", "A3", "A4", "A5"].map((rank) => (
              <Box asChild key={rank} fontSize="xs">
                <SelectItem value={rank} disabled={!arenaAverages}>
                  {rank}平均
                </SelectItem>
              </Box>
            ))}
            <Box asChild fontSize="xs">
              <SelectItem value="rival-avg">ライバル平均</SelectItem>
            </Box>
            <Box asChild fontSize="xs">
              <SelectItem value="rival-top">ライバルトップ</SelectItem>
            </Box>
            <Box asChild fontSize="xs">
              <SelectItem value="personal-best">自己歴代</SelectItem>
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

      <Box
        mt={4}
        rounded="xl"
        border
        borderColor="bpim-border"
        bg="bpim-surface-2/60"
        p={4}
      >
        <Flex direction="col" gap={3}>
          <Flex align="center" justify="between">
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              Notes / Max
            </Text>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="black"
              color="bpim-text"
            >
              {song.notes} / {song.notes * 2}
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              WR
            </Text>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="black"
              color="bpim-text"
            >
              {song.wrScore ?? 0}
              <Text color="bpim-muted">
                {" / "}
                {Number(((song.wrScore ?? 0) / (song.notes * 2)) * 100).toFixed(
                  2,
                )}{" "}
                %
              </Text>
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              スコア平均
            </Text>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="black"
              color="bpim-text"
            >
              {song.kaidenAvg ?? 0}
              <Text color="bpim-muted">
                {" / "}
                {Number(
                  ((song.kaidenAvg ?? 0) / (song.notes * 2)) * 100,
                ).toFixed(2)}{" "}
                %
              </Text>
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              譜面係数
            </Text>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="black"
              color="bpim-text"
            >
              {song.coef ?? -1}
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Flex
              as="span"
              align="center"
              gap={1}
              fontSize="xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {t("newBpi.params.mu.label")}
              <HelpTooltip label={t("newBpi.params.mu.label")}>
                {t("newBpi.params.mu.hint")}
              </HelpTooltip>
            </Flex>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="black"
              color="bpim-text"
            >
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
              fontSize="xs"
              fontWeight="bold"
              color="bpim-muted"
            >
              {t("newBpi.params.sigma.label")}
              <HelpTooltip label={t("newBpi.params.sigma.label")}>
                {t("newBpi.params.sigma.hint")}
              </HelpTooltip>
            </Flex>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="black"
              color="bpim-text"
            >
              {song.sigma !== null && song.sigma !== undefined
                ? song.sigma.toFixed(4)
                : "—"}
            </Text>
          </Flex>
          <Box asChild my={1} bg="bpim-border">
            <Separator />
          </Box>
          <Flex align="center" justify="between">
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              使用オプション
            </Text>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="black"
              color="bpim-text"
            >
              {song.useOption ?? "-"}
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              クリアランプ
            </Text>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="black"
              color="bpim-text"
            >
              {song.clearState || "NO PLAY"}
            </Text>
          </Flex>
          <Flex align="center" justify="between">
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              BP
            </Text>
            <Text
              fontFamily="mono"
              fontSize="sm"
              fontWeight="black"
              color="bpim-danger"
            >
              {song.missCount ?? "-"}
            </Text>
          </Flex>
          {song.scoreAt && (
            <Flex align="center" justify="between">
              <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
                最終更新
              </Text>
              <Text fontFamily="mono" fontSize="sm" fontWeight="black">
                {dayjs(song.scoreAt).format("YYYY/MM/DD HH:mm")} (
                {dayjs(song.scoreAt).fromNow()})
              </Text>
            </Flex>
          )}
        </Flex>
      </Box>
    </>
  );
};
