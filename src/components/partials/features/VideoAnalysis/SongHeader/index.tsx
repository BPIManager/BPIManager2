import { useState } from "react";
import { ExternalLink, ListMusic } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { ChartRef } from "@/types/videoAnalysis/chart";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { SongCandidate } from "@/types/videoAnalysis/title";
import { chartUrl } from "@bpim/textage";
import {
  DIFFICULTY_INITIAL,
  DIFFICULTY_TONE,
} from "@/constants/videoAnalysis/difficulty";
import ChartPicker from "../ChartPicker";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex as="section" direction="col" gap={4}>
      <Flex wrap="wrap" align="end" justify="between" gapX={6} gapY={4}>
        <Flex minW={0} direction="col" gap={2}>
          <Flex wrap="wrap" align="center" gap={2}>
            <Surface
              as="span"
              variant="outline"
              padding="xs"
              textStyle="bodyStrong"
              className={DIFFICULTY_TONE[ref.difficulty]}
            >
              SP{DIFFICULTY_INITIAL[ref.difficulty]} ☆{ref.level}
            </Surface>
            <Surface
              as="span"
              variant="outline"
              padding="xs"
              textStyle="bodyStrong"
            >
              {lanes}
            </Surface>
          </Flex>
          <Text
            as="h2"
            textStyle="display"
            textWrap="balance"
            overflowWrap="break-word"
          >
            {chart.title}
          </Text>
          <Flex
            as="p"
            wrap="wrap"
            gapX={4}
            gapY={1}
            textStyle="lead"
            tone="muted"
          >
            <span>{chart.artist}</span>
            <Text numeric>BPM {chart.bpm}</Text>
            <Text numeric>
              {tFormat("videoAnalysis.song.notes", { n: chart.notes.length })}
            </Text>
          </Flex>
        </Flex>
        <Flex wrap="wrap" align="center" gap={2}>
          <Flex
            as="a"
            inline
            href={chartUrl(ref, mapping.noteLanes ? null : mapping.perm)}
            target="_blank"
            rel="noopener noreferrer"
            h={8}
            align="center"
            gap={1.5}
            rounded="lg"
            px={3}
            textStyle="body"
            tone="primary"
            _hover={{ bg: "bpim-overlay" }}
            _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
          >
            <Box as={ExternalLink} h={3.5} w={3.5} aria-hidden />
            {t("videoAnalysis.song.openTextage")}
          </Flex>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setPicking((v) => !v)}
            aria-expanded={picking}
          >
            <ListMusic aria-hidden />
            {t("videoAnalysis.song.change")}
          </Button>
        </Flex>
      </Flex>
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
    </Flex>
  );
}
