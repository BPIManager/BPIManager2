import { useState } from "react";
import { ExternalLink, ListMusic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartRef } from "@/types/videoAnalysis/chart";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { SongCandidate } from "@/types/videoAnalysis/title";
import { chartUrl } from "@bpim/textage";
import { cn } from "@/lib/utils";
import {
  DIFFICULTY_INITIAL,
  DIFFICULTY_TONE,
} from "@/constants/videoAnalysis/difficulty";
import ChartPicker from "../ChartPicker";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

type Props = {
  result: PlaybackResult;
  candidates: SongCandidate[];
  judged: number | null;
  onChoose: (ref: ChartRef) => void;
};

const isDefault = (perm: number[]) => perm.every((c, i) => c === i + 1);

/** 曲名・譜面と、textage へのリンク。曲・難易度は検索して選び直せる */
export default function SongHeader({
  result,
  candidates,
  judged,
  onChoose,
}: Props) {
  const { t, tFormat } = useTranslation();
  const [picking, setPicking] = useState(false);
  const { ref, chart, mapping } = result;
  const lanes = mapping.noteLanes
    ? t("videoAnalysis.song.shifting")
    : isDefault(mapping.perm)
      ? t("videoAnalysis.song.normal")
      : tFormat("videoAnalysis.song.random", { perm: mapping.perm.join("") });
  return (
    <Stack asChild gap="xl">
      <section>
        <Inline gapX="3xl" gapY="xl" wrap align="end" justify="between">
          <Stack gap="md" minWidth="0">
            <Inline gap="md" wrap align="center">
              <Text
                variant="inherit"
                as="span"
                className={cn(
                  "rounded-sm border px-1.5 py-0.5 text-xs font-bold",
                  DIFFICULTY_TONE[ref.difficulty],
                )}
              >
                SP{DIFFICULTY_INITIAL[ref.difficulty]} ☆{ref.level}
              </Text>
              <Text
                paddingX="sm"
                paddingY="micro"
                className="rounded-sm border border-bpim-border"
                variant="inherit"
                size="xs"
                weight="bold"
              >
                {lanes}
              </Text>
            </Inline>
            <Text
              as="h2"
              variant="inherit"
              size="2xl"
              weight="black"
              wrap="words"
              xlSize="3xl"
            >
              {chart.title}
            </Text>
            <Inline asChild wrap gapX="xl" gapY="xs">
              <Text as="p" variant="muted">
                <span>{chart.artist}</span>
                <Text as="span" variant="inherit" tabular>
                  BPM {chart.bpm}
                </Text>
                <Text as="span" variant="inherit" tabular>
                  {tFormat("videoAnalysis.song.notes", {
                    n: chart.notes.length,
                  })}
                </Text>
              </Text>
            </Inline>
          </Stack>
          <Inline gap="md" wrap align="center">
            <Inline
              asChild
              inline
              align="center"
              gap="sm"
              radius="lg"
              paddingX="lg"
            >
              <Text
                href={chartUrl(ref, mapping.noteLanes ? null : mapping.perm)}
                target="_blank"
                rel="noopener noreferrer"
                className="h-8 hover:bg-bpim-overlay focus-visible:outline-2 focus-visible:outline-bpim-primary"
                variant="inherit"
                as="a"
                size="xs"
                weight="medium"
                color="primary"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden />
                {t("videoAnalysis.song.openTextage")}
              </Text>
            </Inline>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPicking((v) => !v)}
              aria-expanded={picking}
            >
              <ListMusic aria-hidden />
              {t("videoAnalysis.song.change")}
            </Button>
          </Inline>
        </Inline>
        {picking && (
          <ChartPicker
            candidates={candidates}
            current={ref}
            judged={judged}
            onChoose={(r) => {
              setPicking(false);
              onChoose(r);
            }}
          />
        )}
      </section>
    </Stack>
  );
}
