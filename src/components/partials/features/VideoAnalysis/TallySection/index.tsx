import { useMemo, useState } from "react";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useHighlightText } from "@/hooks/videoAnalysis/useHighlightText";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { PatternKey, Tally } from "@/types/videoAnalysis/summary";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import {
  highlights,
  lossRate,
  summarize,
} from "@/lib/videoAnalysis/analysis/summary";
import { knownScreenLane } from "@/lib/videoAnalysis/lanes/timeline";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

type Props = { result: PlaybackResult };

const PATTERNS: PatternKey[] = [
  "scratchChord",
  "keyChord",
  "keySingle",
  "scratchSingle",
];

const COLS: [keyof Tally, string, string][] = [
  ["gr", "GREAT", JUDGE_TEXT.gr],
  ["gd", "GOOD", JUDGE_TEXT.gd],
  ["bd", "BAD", JUDGE_TEXT.bd],
  ["poor", "POOR", JUDGE_TEXT.poor],
  ["fast", "FAST", TIMING_TEXT.fast],
  ["slow", "SLOW", TIMING_TEXT.slow],
];

function Rows({ rows }: { rows: [string, Tally][] }) {
  return (
    <>
      {rows.map(([label, t]) => (
        <tr key={label}>
          <Box
            asChild
            borderB
            borderColor="bpim-border"
            px={2}
            py={1.5}
            fontFamily="sans"
          >
            <td>{label}</td>
          </Box>
          <Box
            asChild
            borderB
            borderColor="bpim-border"
            px={2}
            py={1.5}
            textAlign="right"
          >
            <td>{t.notes}</td>
          </Box>
          {COLS.map(([k, , tone]) => (
            <Box
              asChild
              key={k}
              borderB
              borderColor="bpim-border"
              px={2}
              py={1.5}
              textAlign="right"
            >
              <td className={tone}>{t[k]}</td>
            </Box>
          ))}
          <Box
            asChild
            borderB
            borderColor="bpim-border"
            px={2}
            py={1.5}
            textAlign="right"
          >
            <td>{(lossRate(t) * 100).toFixed(1)}%</td>
          </Box>
        </tr>
      ))}
    </>
  );
}

/** レーン別・パターン別の集計と、偏りのまとめ（見出しは、開閉する欄の側に出す）。レーンはプレー時の配置と元の譜面の配置を切り替えられる */
export default function TallySection({ result }: Props) {
  const { t, tFormat } = useTranslation();
  const highlightText = useHighlightText();
  const { chart, analysis, mapping } = result;
  const table = useMemo(
    () => summarize(chart, analysis, (n) => knownScreenLane(n, mapping)),
    [chart, analysis, mapping],
  );
  const notes = useMemo(() => highlights(table), [table]);
  const [played, setPlayed] = useState(true);
  const lanes = played ? table.played : table.original;
  const laneName = (l: number) =>
    l === 0
      ? t("videoAnalysis.lane.scratch")
      : tFormat("videoAnalysis.lane.key", { n: l });
  return (
    <Flex as="section" direction="col" gap={3}>
      <Flex wrap="wrap" align="center" justify="end" gap={3}>
        <Flex align="center" gap={2}>
          <Switch
            id="tally-played"
            checked={played}
            onCheckedChange={setPlayed}
          />
          <Box asChild fontSize="xs">
            <Label htmlFor="tally-played">
              {t("videoAnalysis.tally.played")}
            </Label>
          </Box>
        </Flex>
      </Flex>
      {notes.length > 0 && (
        <Flex as="ul" direction="col" gap={1} fontSize="xs">
          {notes.map((h) => (
            <li key={`${h.kind}-${"lane" in h ? h.lane : h.pattern}`}>
              {highlightText(h)}
            </li>
          ))}
        </Flex>
      )}
      <Box overflowX="auto" rounded="lg" border borderColor="bpim-border">
        <Box
          asChild
          w="full"
          borderCollapse="collapse"
          fontFamily="mono"
          fontSize="xs"
          tabularNums
        >
          <table>
            <Box asChild bg="bpim-surface" color="bpim-muted">
              <thead>
                <tr>
                  <Box
                    asChild
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    textAlign="left"
                    fontWeight="medium"
                  >
                    <th>
                      {played
                        ? t("videoAnalysis.tally.lanePlayed")
                        : t("videoAnalysis.tally.laneOriginal")}
                    </th>
                  </Box>
                  <Box
                    asChild
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    textAlign="right"
                    fontWeight="medium"
                  >
                    <th>{t("videoAnalysis.tally.notes")}</th>
                  </Box>
                  {COLS.map(([k, label]) => (
                    <Box
                      asChild
                      key={k}
                      borderB
                      borderColor="bpim-border"
                      px={2}
                      py={1.5}
                      textAlign="right"
                      fontWeight="medium"
                    >
                      <th>{label}</th>
                    </Box>
                  ))}
                  <Box
                    asChild
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    textAlign="right"
                    fontWeight="medium"
                  >
                    <th>{t("videoAnalysis.tally.loss")}</th>
                  </Box>
                </tr>
              </thead>
            </Box>
            <tbody>
              <Rows
                rows={lanes.map(
                  (tally, l) => [laneName(l), tally] as [string, Tally],
                )}
              />
              <Rows
                rows={PATTERNS.map(
                  (k) =>
                    [t(`videoAnalysis.pattern.${k}`), table.pattern[k]] as [
                      string,
                      Tally,
                    ],
                )}
              />
            </tbody>
          </table>
        </Box>
      </Box>
    </Flex>
  );
}
