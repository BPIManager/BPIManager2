import { ArrowLeft } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { MiniBpiChip } from "@/components/partials/common/OptimizerGoalCard";

import DifficultyBadge from "@/components/ui/complex/value/difficulty-badge";
import { type SongSearchResult } from "@/hooks/songs/useSongSearch";
import { useTranslation } from "@/hooks/common/useTranslation";

import {
  quickScoreOptions,
  bpiQuickOptions,
  scoreRate,
} from "@/components/partials/features/Analytics/BpiOptimizer/ui/CustomGoal/SongTargetModal/quickOptions";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export interface SongEditStepProps {
  selectedSong: SongSearchResult;
  setSelectedSong: (value: SongSearchResult | null) => void;
  exScoreInput: string;
  setExScoreInput: (value: string) => void;
  currentExScore: number | null;
  maxScore: number | null;
  enteredRate: number | null;
  enteredBpi: number | null;
  diffFromCurrent: number | null;
  rankDetailText: string | null;
  t: ReturnType<typeof useTranslation>["t"];
  tFormat: ReturnType<typeof useTranslation>["tFormat"];
}

/** 選んだ曲の EX スコアを入力し、BPI・ランク差分を確認する段階。 */
export const SongEditStep = ({
  selectedSong,
  setSelectedSong,
  exScoreInput,
  setExScoreInput,
  currentExScore,
  maxScore,
  enteredRate,
  enteredBpi,
  diffFromCurrent,
  rankDetailText,
  t,
  tFormat,
}: SongEditStepProps) => {
  return (
    <Stack gap="xl" minWidth="0">
      <Button
        variant="unstyled"
        onClick={() => setSelectedSong(null)}
        self="start"
        textSize="xs"
        foreground="muted"
        hoverForeground="text"
        display="flex"
        align="center"
        gap="xs"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        {t("optimizer.customGoal.changeSong")}
      </Button>

      <Stack
        gap="xs"
        minWidth="0"
        radius="lg"
        border="default"
        surface="base"
        padding="lg"
      >
        <Inline gap="md" align="center" minWidth="0">
          <DifficultyBadge difficulty={selectedSong.difficulty} />
          <Text grow variant="strong" minWidth="0" truncate>
            {selectedSong.title}
          </Text>
        </Inline>
        <Text variant="supporting">
          {currentExScore != null
            ? tFormat("optimizer.customGoal.currentScore", {
                score: currentExScore,
                rate: scoreRate(currentExScore, selectedSong.notes).toFixed(2),
              })
            : t("optimizer.customGoal.unplayed")}
        </Text>
      </Stack>

      <Stack gap="md" minWidth="0">
        <Inline gap="md" align="center" justify="between" minWidth="0">
          <Text
            as="label"
            variant="inherit"
            size="xs"
            weight="bold"
            color="muted"
          >
            {t("optimizer.customGoal.targetExScore")}
          </Text>
          <Inline gap="sm" align="center">
            {rankDetailText && (
              <Text
                variant="inherit"
                size="xs"
                weight="bold"
                color="primary"
                family="mono"
              >
                {rankDetailText}
              </Text>
            )}
            {enteredBpi != null && (
              <Inline asChild align="center" gap="xs">
                <Text
                  variant="inherit"
                  size="xs"
                  weight="bold"
                  color="subtle"
                >
                  BPI
                  <MiniBpiChip bpi={enteredBpi} />
                </Text>
              </Inline>
            )}
          </Inline>
        </Inline>

        <Inline gap="md" align="center">
          <div className="h-2 flex-1 overflow-hidden rounded-full bg-bpim-muted/15">
            <div
              className="h-full rounded-full bg-bpim-primary transition-all"
              style={{
                width: `${Math.min(100, Math.max(0, enteredRate ?? 0))}%`,
              }}
            />
          </div>
          <Text
            width="16"
            variant="muted-strong-small"
            align="right"
            family="mono"
            noShrink
          >
            {enteredRate != null ? `${enteredRate.toFixed(2)}%` : "-"}
          </Text>
        </Inline>

        <Inline gap="md" wrap align="center">
          <Input
            type="number"
            inputMode="numeric"
            min={0}
            max={maxScore ?? undefined}
            value={exScoreInput}
            onChange={(e) => setExScoreInput(e.target.value)}
            className="h-9 font-mono"
          />
          <Text variant="supporting" family="mono" noShrink>
            MAX {maxScore}
          </Text>
          {diffFromCurrent != null && (
            <Inline asChild align="center" gap="xs">
              <Text variant="inherit" size="xs" noShrink>
                <Text
                  variant="inherit"
                  size="xs"
                  weight="bold"
                  color="subtle"
                >
                  {t("optimizer.customGoal.diffFromCurrent")}
                </Text>
                <Text
                  variant="inherit"
                  as="span"
                  className={cn(
                    "font-mono font-bold",
                    diffFromCurrent > 0
                      ? "text-bpim-primary"
                      : diffFromCurrent < 0
                        ? "text-bpim-danger"
                        : "text-bpim-muted",
                  )}
                >
                  {diffFromCurrent > 0 ? "+" : ""}
                  {diffFromCurrent}
                </Text>
              </Text>
            </Inline>
          )}
        </Inline>

        <Inline gap="sm" wrap align="stretch">
          {quickScoreOptions(selectedSong).map((opt) => (
            <Button
              key={opt.label}
              type="button"
              variant="outline"
              size="sm"
              height="auto"
              direction="column"
              gap="none"
              paddingX="md"
              paddingY="xs"
              onClick={() => setExScoreInput(String(opt.score))}
            >
              <Text variant="inherit" size="xs" weight="bold">
                {opt.label}
              </Text>
              <Text variant="caption" family="mono">
                {opt.score}
              </Text>
              {opt.bpi != null && (
                <Text
                  variant="inherit"
                  size="xs"
                  color="primary"
                  family="mono"
                >
                  BPI {opt.bpi.toFixed(1)}
                </Text>
              )}
            </Button>
          ))}
        </Inline>

        <Inline gap="sm" wrap align="stretch">
          {bpiQuickOptions(selectedSong).map((opt) => (
            <Button
              key={opt.bpi}
              type="button"
              variant="outline"
              size="sm"
              height="auto"
              direction="column"
              gap="none"
              paddingX="md"
              paddingY="xs"
              onClick={() => setExScoreInput(String(opt.score))}
            >
              <Text variant="inherit" size="xs" weight="bold">
                BPI {opt.bpi}
              </Text>
              <Text variant="caption" family="mono">
                {opt.score}
              </Text>
            </Button>
          ))}
        </Inline>
      </Stack>
    </Stack>
  );
};
