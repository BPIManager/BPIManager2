import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartRef, TextageSong } from "@/types/videoAnalysis/chart";
import type { Difficulty } from "@/types/videoAnalysis/domain";
import {
  DIFFICULTY_INITIAL,
  DIFFICULTY_TONE,
} from "@/constants/videoAnalysis/difficulty";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import SearchField from "@/components/ui/complex/form/search-field/search-field";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

type Props = {
  query: string;
  onQuery: (q: string) => void;
  /** 検索欄に入力がある（なければ、曲名の読み取りの候補を出している） */
  searching: boolean;
  loading: boolean;
  error: string | null;
  songs: TextageSong[];
  song: TextageSong | null;
  onSong: (song: TextageSong | null) => void;
  charts: { difficulty: Difficulty; level: number }[];
  current: ChartRef | null;
  judged: number | null;
  onChart: (difficulty: Difficulty, level: number) => void;
};

export default function ChartPickerView({
  query,
  onQuery,
  searching,
  loading,
  error,
  songs,
  song,
  onSong,
  charts,
  current,
  judged,
  onChart,
}: Props) {
  const { t, tFormat } = useTranslation();
  return (
    <Flex asChild direction="col" gap={3}>
      <DashCard padding="md" as="section">
        <Flex direction="col" gap={1}>
          <Text as="h2" textStyle="heading">
            {t("videoAnalysis.picker.title")}
          </Text>
          {judged !== null && (
            <Text as="p" textStyle="body" tone="muted">
              {tFormat("videoAnalysis.picker.judged", { n: judged })}
            </Text>
          )}
        </Flex>

        <SearchField
          value={query}
          onChange={onQuery}
          label={t("videoAnalysis.picker.search")}
        />

        {song ? (
          <Flex direction="col" gap={2}>
            <Flex align="center" gap={2}>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onSong(null)}
                aria-label={t("videoAnalysis.picker.back")}
              >
                <ChevronLeft aria-hidden />
              </Button>
              <Box minW={0}>
                <Text as="p" truncate textStyle="heading">
                  {song.title}
                  {song.subtitle && (
                    <Text ml={1} textStyle="body" tone="muted">
                      {song.subtitle}
                    </Text>
                  )}
                </Text>
                <Text as="p" truncate textStyle="body" tone="muted">
                  {song.artist}
                </Text>
              </Box>
            </Flex>
            {loading && charts.length === 0 && (
              <Text as="p" textStyle="body" tone="muted">
                {t("videoAnalysis.picker.loading")}
              </Text>
            )}
            <Flex wrap="wrap" gap={2}>
              {charts.map(({ difficulty, level }) => {
                const selected =
                  current?.song.tag === song.tag &&
                  current.difficulty === difficulty;
                return (
                  <Box
                    as="button"
                    key={difficulty}
                    type="button"
                    disabled={selected}
                    onClick={() => onChart(difficulty, level)}
                    rounded="lg"
                    border
                    padX="md"
                    padY="sm"
                    textStyle="heading"
                    transition="opacity"
                    _hover={{ opacity: 80 }}
                    _disabled={{ opacity: 50 }}
                    className={DIFFICULTY_TONE[difficulty]}
                  >
                    SP{DIFFICULTY_INITIAL[difficulty]}
                    {level > 0 && ` ☆${level}`}
                  </Box>
                );
              })}
            </Flex>
          </Flex>
        ) : (
          <Flex direction="col" gap={1}>
            <Text as="p" textStyle="body" tone="muted">
              {searching
                ? t("videoAnalysis.picker.results")
                : t("videoAnalysis.candidates")}
            </Text>
            {error && (
              <Text as="p" textStyle="body" tone="danger">
                {t("videoAnalysis.picker.loadFailed")}
              </Text>
            )}
            {searching && loading && (
              <Text as="p" textStyle="body" tone="muted">
                {t("videoAnalysis.picker.loading")}
              </Text>
            )}
            {searching && !loading && !error && songs.length === 0 && (
              <Text as="p" textStyle="body" tone="muted">
                {t("videoAnalysis.picker.noResult")}
              </Text>
            )}
            <Flex as="ul" maxH={72} direction="col" overflowY="auto">
              {songs.map((s) => (
                <li key={s.tag}>
                  <Surface
                    display="flex"
                    variant="ghost"
                    padding="sm"
                    interactive
                    as="button"
                    type="button"
                    onClick={() => onSong(s)}
                    w="full"
                    minW={0}
                    direction="col"
                    align="start"
                    textAlign="left"
                  >
                    <Text w="full" truncate textStyle="lead">
                      {s.title}
                      {s.subtitle && (
                        <Text ml={1} textStyle="body" tone="muted">
                          {s.subtitle}
                        </Text>
                      )}
                    </Text>
                    <Text w="full" truncate textStyle="body" tone="muted">
                      {s.artist}
                    </Text>
                  </Surface>
                </li>
              ))}
            </Flex>
          </Flex>
        )}
      </DashCard>
    </Flex>
  );
}
