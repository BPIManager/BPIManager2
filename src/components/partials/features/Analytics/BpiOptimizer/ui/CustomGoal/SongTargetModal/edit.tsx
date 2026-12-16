import { ArrowLeft } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { MiniBpiChip } from "@/components/partials/common/OptimizerGoalCard";

import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import { type SongSearchResult } from "@/hooks/songs/useSongSearch";
import { useTranslation } from "@/hooks/common/useTranslation";

import {
  quickScoreOptions,
  bpiQuickOptions,
  scoreRate,
} from "@/components/partials/features/Analytics/BpiOptimizer/ui/CustomGoal/SongTargetModal/quickOptions";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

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
    <Flex minW={0} direction="col" gap={4}>
      <TextLink
        variant="quiet"
        as="button"
        onClick={() => setSelectedSong(null)}
        align="center"
        gap={1}
        self="start"
        textStyle="body"
        tone="muted"
      >
        <Box as={ArrowLeft} h={3.5} w={3.5} />
        {t("optimizer.customGoal.changeSong")}
      </TextLink>

      <Surface display="flex" padding="md" minW={0} direction="col" gap={1}>
        <Flex minW={0} align="center" gap={2}>
          <DifficultyChip difficulty={selectedSong.difficulty} shape="label">
            {selectedSong.difficulty.charAt(0)}
          </DifficultyChip>
          <Text minW={0} flex={1} truncate textStyle="heading" tone="default">
            {selectedSong.title}
          </Text>
        </Flex>
        <Text textStyle="body" tone="muted">
          {currentExScore != null
            ? tFormat("optimizer.customGoal.currentScore", {
                score: currentExScore,
                rate: scoreRate(currentExScore, selectedSong.notes).toFixed(2),
              })
            : t("optimizer.customGoal.unplayed")}
        </Text>
      </Surface>

      <Flex minW={0} direction="col" gap={2}>
        <Flex minW={0} align="center" justify="between" gap={2}>
          <Text as="label" textStyle="bodyStrong" tone="muted">
            {t("optimizer.customGoal.targetExScore")}
          </Text>
          <Flex align="center" gap={1.5}>
            {rankDetailText && (
              <Text textStyle="bodyStrong" numeric tone="primary">
                {rankDetailText}
              </Text>
            )}
            {enteredBpi != null && (
              <Flex
                as="span"
                align="center"
                gap={1}
                textStyle="label"
                tone="subtle"
              >
                BPI
                <MiniBpiChip bpi={enteredBpi} />
              </Flex>
            )}
          </Flex>
        </Flex>

        <Flex align="center" gap={2}>
          <Swatch paint="track" h={2} flex={1} overflow="hidden">
            <Swatch
              paint="primary"
              h="full"
              style={{
                width: `${Math.min(100, Math.max(0, enteredRate ?? 0))}%`,
              }}
            />
          </Swatch>
          <Text
            w={16}
            shrink={0}
            textAlign="right"
            textStyle="bodyStrong"
            numeric
            tone="muted"
          >
            {enteredRate != null ? `${enteredRate.toFixed(2)}%` : "-"}
          </Text>
        </Flex>

        <Flex wrap="wrap" align="center" gap={2}>
          <Box asChild h={9} numeric>
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              max={maxScore ?? undefined}
              value={exScoreInput}
              onChange={(e) => setExScoreInput(e.target.value)}
            />
          </Box>
          <Text shrink={0} textStyle="body" numeric tone="muted">
            MAX {maxScore}
          </Text>
          {diffFromCurrent != null && (
            <Flex as="span" shrink={0} align="center" gap={1} textStyle="body">
              <Text textStyle="label" tone="subtle">
                {t("optimizer.customGoal.diffFromCurrent")}
              </Text>
              <Text
                textStyle="strong"
                numeric
                tone={
                  diffFromCurrent > 0
                    ? "primary"
                    : diffFromCurrent < 0
                      ? "danger"
                      : "muted"
                }
              >
                {diffFromCurrent > 0 ? "+" : ""}
                {diffFromCurrent}
              </Text>
            </Flex>
          )}
        </Flex>

        <Flex wrap="wrap" gap={1.5}>
          {quickScoreOptions(selectedSong).map((opt) => (
            <Box asChild key={opt.label} h="auto" direction="col" gap={0}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setExScoreInput(String(opt.score))}
              >
                <Text textStyle="bodyStrong">{opt.label}</Text>
                <Text textStyle="caption" numeric tone="muted">
                  {opt.score}
                </Text>
                {opt.bpi != null && (
                  <Text textStyle="caption" numeric tone="primary">
                    BPI {opt.bpi.toFixed(1)}
                  </Text>
                )}
              </Button>
            </Box>
          ))}
        </Flex>

        <Flex wrap="wrap" gap={1.5}>
          {bpiQuickOptions(selectedSong).map((opt) => (
            <Box asChild key={opt.bpi} h="auto" direction="col" gap={0}>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setExScoreInput(String(opt.score))}
              >
                <Text textStyle="bodyStrong">BPI {opt.bpi}</Text>
                <Text textStyle="caption" numeric tone="muted">
                  {opt.score}
                </Text>
              </Button>
            </Box>
          ))}
        </Flex>
      </Flex>
    </Flex>
  );
};
