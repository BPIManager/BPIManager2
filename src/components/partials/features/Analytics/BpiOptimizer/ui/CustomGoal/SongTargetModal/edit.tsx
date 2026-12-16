import { ArrowLeft } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { MiniBpiChip } from "@/components/partials/common/OptimizerGoalCard";

import DifficultyBadge from "../../DifficultyBadge";
import { type SongSearchResult } from "@/hooks/songs/useSongSearch";
import { useTranslation } from "@/hooks/common/useTranslation";

import {
  quickScoreOptions,
  bpiQuickOptions,
  scoreRate,
} from "@/components/partials/features/Analytics/BpiOptimizer/ui/CustomGoal/SongTargetModal/quickOptions";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Flex
        as="button"
        onClick={() => setSelectedSong(null)}
        align="center"
        gap={1}
        self="start"
        fontSize="xs"
        color="bpim-muted"
        _hover={{ color: "bpim-text" }}
      >
        <Box as={ArrowLeft} h={3.5} w={3.5} />
        {t("optimizer.customGoal.changeSong")}
      </Flex>

      <Flex
        minW={0}
        direction="col"
        gap={1}
        rounded="lg"
        border
        borderColor="bpim-border"
        bg="bpim-surface"
        p={3}
      >
        <Flex minW={0} align="center" gap={2}>
          <DifficultyBadge difficulty={selectedSong.difficulty} />
          <Text
            minW={0}
            flex={1}
            truncate
            fontSize="sm"
            fontWeight="bold"
            color="bpim-text"
          >
            {selectedSong.title}
          </Text>
        </Flex>
        <Text fontSize="xs" color="bpim-muted">
          {currentExScore != null
            ? tFormat("optimizer.customGoal.currentScore", {
                score: currentExScore,
                rate: scoreRate(currentExScore, selectedSong.notes).toFixed(2),
              })
            : t("optimizer.customGoal.unplayed")}
        </Text>
      </Flex>

      <Flex minW={0} direction="col" gap={2}>
        <Flex minW={0} align="center" justify="between" gap={2}>
          <Text as="label" fontSize="xs" fontWeight="bold" color="bpim-muted">
            {t("optimizer.customGoal.targetExScore")}
          </Text>
          <Flex align="center" gap={1.5}>
            {rankDetailText && (
              <Text
                fontFamily="mono"
                fontSize="xs"
                fontWeight="bold"
                color="bpim-primary"
              >
                {rankDetailText}
              </Text>
            )}
            {enteredBpi != null && (
              <Flex
                as="span"
                align="center"
                gap={1}
                fontSize="2xs"
                fontWeight="bold"
                color="bpim-subtle"
              >
                BPI
                <MiniBpiChip bpi={enteredBpi} />
              </Flex>
            )}
          </Flex>
        </Flex>

        <Flex align="center" gap={2}>
          <Box
            h={2}
            flex={1}
            overflow="hidden"
            rounded="full"
            bg="bpim-muted/15"
          >
            <Box
              h="full"
              rounded="full"
              bg="bpim-primary"
              transition="all"
              style={{
                width: `${Math.min(100, Math.max(0, enteredRate ?? 0))}%`,
              }}
            />
          </Box>
          <Text
            w={16}
            shrink={0}
            textAlign="right"
            fontFamily="mono"
            fontSize="xs"
            fontWeight="bold"
            color="bpim-muted"
          >
            {enteredRate != null ? `${enteredRate.toFixed(2)}%` : "-"}
          </Text>
        </Flex>

        <Flex wrap="wrap" align="center" gap={2}>
          <Box asChild h={9} fontFamily="mono">
            <Input
              type="number"
              inputMode="numeric"
              min={0}
              max={maxScore ?? undefined}
              value={exScoreInput}
              onChange={(e) => setExScoreInput(e.target.value)}
            />
          </Box>
          <Text shrink={0} fontFamily="mono" fontSize="xs" color="bpim-muted">
            MAX {maxScore}
          </Text>
          {diffFromCurrent != null && (
            <Flex as="span" shrink={0} align="center" gap={1} fontSize="xs">
              <Text fontSize="2xs" fontWeight="bold" color="bpim-subtle">
                {t("optimizer.customGoal.diffFromCurrent")}
              </Text>
              <Text
                fontFamily="mono"
                fontWeight="bold"
                color={
                  diffFromCurrent > 0
                    ? "bpim-primary"
                    : diffFromCurrent < 0
                      ? "bpim-danger"
                      : "bpim-muted"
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
            <Box
              asChild
              key={opt.label}
              h="auto"
              direction="col"
              gap={0}
              px={2}
              py={1}
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setExScoreInput(String(opt.score))}
              >
                <Text fontSize="xs" fontWeight="bold">
                  {opt.label}
                </Text>
                <Text fontFamily="mono" fontSize="2xs" color="bpim-muted">
                  {opt.score}
                </Text>
                {opt.bpi != null && (
                  <Text fontFamily="mono" fontSize="2xs" color="bpim-primary">
                    BPI {opt.bpi.toFixed(1)}
                  </Text>
                )}
              </Button>
            </Box>
          ))}
        </Flex>

        <Flex wrap="wrap" gap={1.5}>
          {bpiQuickOptions(selectedSong).map((opt) => (
            <Box
              asChild
              key={opt.bpi}
              h="auto"
              direction="col"
              gap={0}
              px={2}
              py={1}
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setExScoreInput(String(opt.score))}
              >
                <Text fontSize="xs" fontWeight="bold">
                  BPI {opt.bpi}
                </Text>
                <Text fontFamily="mono" fontSize="2xs" color="bpim-muted">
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
