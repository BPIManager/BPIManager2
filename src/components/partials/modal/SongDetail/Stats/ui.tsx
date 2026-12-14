"use client";

import { SongWithScore } from "@/types/songs/score";
import { Separator } from "@/components/ui/separator";
import { useTranslation } from "@/hooks/common/useTranslation";
import HelpTooltip from "@/components/ui/help-tooltip";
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
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
      <Inline
        paddingTop="md"
        gap="md"
        align="center"
        justify="end"
        paddingX="xs"
      >
        <Text variant="eyebrow">比較</Text>
        <Select value={selectedRef} onValueChange={onSelectedRefChange}>
          <SelectTrigger className="h-6 w-30 text-[10px] px-2 py-0">
            <SelectValue placeholder="-" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="none" className="text-xs text-bpim-muted">
              非表示
            </SelectItem>
            {["A1", "A2", "A3", "A4", "A5"].map((rank) => (
              <SelectItem
                key={rank}
                value={rank}
                className="text-xs"
                disabled={!arenaAverages}
              >
                {rank}平均
              </SelectItem>
            ))}
            <SelectItem value="rival-avg" className="text-xs">
              ライバル平均
            </SelectItem>
            <SelectItem value="rival-top" className="text-xs">
              ライバルトップ
            </SelectItem>
            <SelectItem value="personal-best" className="text-xs">
              自己歴代
            </SelectItem>
          </SelectContent>
        </Select>
      </Inline>

      <BPIChart
        key={song.songId}
        data={chartData}
        maxScore={maxScore}
        song={song}
        refScore={refScore}
        refLabel={refLabel}
      />

      <Stack
        marginTop="xl"
        surface="subtle"
        padding="xl"
        radius="card"
        border="default"
        gap="lg"
      >
        <Inline gap="none" align="center" justify="between">
          <Text
            variant="inherit"
            size="xs"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            Notes / Max
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="black"
            color="text"
            family="mono"
          >
            {song.notes} / {song.notes * 2}
          </Text>
        </Inline>
        <Inline gap="none" align="center" justify="between">
          <Text
            variant="inherit"
            size="xs"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            WR
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="black"
            color="text"
            family="mono"
          >
            {song.wrScore ?? 0}
            <Text variant="inherit" color="muted">
              {" / "}
              {Number(((song.wrScore ?? 0) / (song.notes * 2)) * 100).toFixed(
                2,
              )}{" "}
              %
            </Text>
          </Text>
        </Inline>
        <Inline gap="none" align="center" justify="between">
          <Text
            variant="inherit"
            size="xs"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            スコア平均
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="black"
            color="text"
            family="mono"
          >
            {song.kaidenAvg ?? 0}
            <Text variant="inherit" color="muted">
              {" / "}
              {Number(((song.kaidenAvg ?? 0) / (song.notes * 2)) * 100).toFixed(
                2,
              )}{" "}
              %
            </Text>
          </Text>
        </Inline>
        <Inline gap="none" align="center" justify="between">
          <Text
            variant="inherit"
            size="xs"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            譜面係数
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="black"
            color="text"
            family="mono"
          >
            {song.coef ?? -1}
          </Text>
        </Inline>
        <Inline gap="none" align="center" justify="between">
          <Inline asChild align="center" gap="xs">
            <Text
              variant="inherit"
              size="xs"
              weight="bold"
              color="muted"
              transform="uppercase"
            >
              {t("newBpi.params.mu.label")}
              <HelpTooltip label={t("newBpi.params.mu.label")}>
                {t("newBpi.params.mu.hint")}
              </HelpTooltip>
            </Text>
          </Inline>
          <Text
            variant="inherit"
            size="sm"
            weight="black"
            color="text"
            family="mono"
          >
            {song.mu !== null && song.mu !== undefined
              ? song.mu.toFixed(4)
              : "—"}
          </Text>
        </Inline>
        <Inline gap="none" align="center" justify="between">
          <Inline asChild align="center" gap="xs">
            <Text
              variant="inherit"
              size="xs"
              weight="bold"
              color="muted"
              transform="uppercase"
            >
              {t("newBpi.params.sigma.label")}
              <HelpTooltip label={t("newBpi.params.sigma.label")}>
                {t("newBpi.params.sigma.hint")}
              </HelpTooltip>
            </Text>
          </Inline>
          <Text
            variant="inherit"
            size="sm"
            weight="black"
            color="text"
            family="mono"
          >
            {song.sigma !== null && song.sigma !== undefined
              ? song.sigma.toFixed(4)
              : "—"}
          </Text>
        </Inline>
        <Separator className="my-1 bg-bpim-border" />
        <Inline gap="none" align="center" justify="between">
          <Text
            variant="inherit"
            size="xs"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            使用オプション
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="black"
            color="text"
            family="mono"
          >
            {song.useOption ?? "-"}
          </Text>
        </Inline>
        <Inline gap="none" align="center" justify="between">
          <Text
            variant="inherit"
            size="xs"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            クリアランプ
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="black"
            color="text"
            family="mono"
          >
            {song.clearState || "NO PLAY"}
          </Text>
        </Inline>
        <Inline gap="none" align="center" justify="between">
          <Text
            variant="inherit"
            size="xs"
            weight="bold"
            color="muted"
            transform="uppercase"
          >
            BP
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="black"
            color="danger"
            family="mono"
          >
            {song.missCount ?? "-"}
          </Text>
        </Inline>
        {song.scoreAt && (
          <Inline gap="none" align="center" justify="between">
            <Text
              variant="inherit"
              size="xs"
              weight="bold"
              color="muted"
              transform="uppercase"
            >
              最終更新
            </Text>
            <Text variant="inherit" size="sm" weight="black" family="mono">
              {dayjs(song.scoreAt).format("YYYY/MM/DD HH:mm")} (
              {dayjs(song.scoreAt).fromNow()})
            </Text>
          </Inline>
        )}
      </Stack>
    </>
  );
};
