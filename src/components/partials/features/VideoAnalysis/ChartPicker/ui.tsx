import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import SearchField from "@/components/ui/complex/filter/search-field";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartRef, TextageSong } from "@/types/videoAnalysis/chart";
import type { Difficulty } from "@/types/videoAnalysis/domain";
import {
  DIFFICULTY_INITIAL,
  DIFFICULTY_TONE,
} from "@/constants/videoAnalysis/difficulty";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Stack asChild gap="lg">
      <section className="rounded-2xl border border-bpim-border bg-bpim-surface p-4">
        <Stack gap="xs">
          <Text variant="inherit" as="h2" size="sm" weight="bold">
            {t("videoAnalysis.picker.title")}
          </Text>
          {judged !== null && (
            <Text as="p" variant="supporting">
              {tFormat("videoAnalysis.picker.judged", { n: judged })}
            </Text>
          )}
        </Stack>

        <SearchField
          label={t("videoAnalysis.picker.search")}
          placeholder={t("videoAnalysis.picker.search")}
          value={query}
          onChange={onQuery}
        />

        {song ? (
          <Stack gap="md">
            <Inline gap="md" align="center">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onSong(null)}
                aria-label={t("videoAnalysis.picker.back")}
              >
                <ChevronLeft aria-hidden />
              </Button>
              <div className="min-w-0">
                <Text variant="inherit" as="p" size="sm" weight="bold" truncate>
                  {song.title}
                  {song.subtitle && (
                    <Text
                      variant="inherit"
                      size="xs"
                      weight="normal"
                      color="muted"
                      marginStart="xs"
                    >
                      {song.subtitle}
                    </Text>
                  )}
                </Text>
                <Text as="p" variant="supporting" truncate>
                  {song.artist}
                </Text>
              </div>
            </Inline>
            {loading && charts.length === 0 && (
              <Text as="p" variant="supporting">
                {t("videoAnalysis.picker.loading")}
              </Text>
            )}
            <Inline gap="md" wrap align="stretch">
              {charts.map(({ difficulty, level }) => {
                const selected =
                  current?.song.tag === song.tag &&
                  current.difficulty === difficulty;
                return (
                  <Button
                    variant="unstyled"
                    key={difficulty}
                    type="button"
                    disabled={selected}
                    onClick={() => onChart(difficulty, level)}
                    className={cn(
                      "hover:opacity-80",
                      DIFFICULTY_TONE[difficulty],
                    )}
                    radius={"lg"}
                    borderSide={"all"}
                    paddingX={"lg"}
                    paddingY={"sm"}
                    textSize={"sm"}
                    textWeight={"bold"}
                    transition={"opacity"}
                  >
                    SP{DIFFICULTY_INITIAL[difficulty]}
                    {level > 0 && ` ☆${level}`}
                  </Button>
                );
              })}
            </Inline>
          </Stack>
        ) : (
          <Stack gap="xs">
            <Text as="p" variant="supporting">
              {searching
                ? t("videoAnalysis.picker.results")
                : t("videoAnalysis.candidates")}
            </Text>
            {error && (
              <Text variant="inherit" as="p" size="xs" color="danger">
                {t("videoAnalysis.picker.loadFailed")}
              </Text>
            )}
            {searching && loading && (
              <Text as="p" variant="supporting">
                {t("videoAnalysis.picker.loading")}
              </Text>
            )}
            {searching && !loading && !error && songs.length === 0 && (
              <Text as="p" variant="supporting">
                {t("videoAnalysis.picker.noResult")}
              </Text>
            )}
            <ul className="flex max-h-72 flex-col overflow-y-auto">
              {songs.map((s) => (
                <li key={s.tag}>
                  <Button
                    variant="unstyled"
                    type="button"
                    onClick={() => onSong(s)}
                    hoverBackground="overlay-muted"
                    display="flex"
                    minWidth="0"
                    direction="column"
                    align="start"
                    paddingX="md"
                    paddingY="sm"
                    textAlign="left"
                    fullWidth
                  >
                    <Text
                      width="full"
                      variant="inherit"
                      size="sm"
                      weight="medium"
                      truncate
                    >
                      {s.title}
                      {s.subtitle && (
                        <Text
                          variant="inherit"
                          size="xs"
                          weight="normal"
                          color="muted"
                          marginStart="xs"
                        >
                          {s.subtitle}
                        </Text>
                      )}
                    </Text>
                    <Text width="full" variant="supporting" truncate>
                      {s.artist}
                    </Text>
                  </Button>
                </li>
              ))}
            </ul>
          </Stack>
        )}
      </section>
    </Stack>
  );
}
