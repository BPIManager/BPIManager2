import { useMemo, useState } from "react";
import Text from "@/components/ui/complex/typography/text";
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
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
          <td className="border-b border-bpim-border px-2 py-1.5 font-sans">
            {label}
          </td>
          <td className="border-b border-bpim-border px-2 py-1.5 text-right">
            {t.notes}
          </td>
          {COLS.map(([k, , tone]) => (
            <td
              key={k}
              className={`border-b border-bpim-border px-2 py-1.5 text-right ${tone}`}
            >
              {t[k]}
            </td>
          ))}
          <td className="border-b border-bpim-border px-2 py-1.5 text-right">
            {(lossRate(t) * 100).toFixed(1)}%
          </td>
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
    <Stack asChild gap="lg">
      <section>
        <Inline gap="lg" wrap align="center" justify="end">
          <Inline gap="md" align="center">
            <Switch
              id="tally-played"
              checked={played}
              onCheckedChange={setPlayed}
            />
            <Text as="label" htmlFor="tally-played" size="xs">
              {t("videoAnalysis.tally.played")}
            </Text>
          </Inline>
        </Inline>
        {notes.length > 0 && (
          <Stack asChild gap="xs">
            <ul className="text-xs">
              {notes.map((h) => (
                <li key={`${h.kind}-${"lane" in h ? h.lane : h.pattern}`}>
                  {highlightText(h)}
                </li>
              ))}
            </ul>
          </Stack>
        )}
        <div className="overflow-x-auto rounded-lg border border-bpim-border">
          <table className="w-full border-collapse font-mono text-xs tabular-nums">
            <thead className="bg-bpim-surface text-bpim-muted">
              <tr>
                <th className="border-b border-bpim-border px-2 py-1.5 text-left font-medium">
                  {played
                    ? t("videoAnalysis.tally.lanePlayed")
                    : t("videoAnalysis.tally.laneOriginal")}
                </th>
                <th className="border-b border-bpim-border px-2 py-1.5 text-right font-medium">
                  {t("videoAnalysis.tally.notes")}
                </th>
                {COLS.map(([k, label]) => (
                  <th
                    key={k}
                    className="border-b border-bpim-border px-2 py-1.5 text-right font-medium"
                  >
                    {label}
                  </th>
                ))}
                <th className="border-b border-bpim-border px-2 py-1.5 text-right font-medium">
                  {t("videoAnalysis.tally.loss")}
                </th>
              </tr>
            </thead>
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
        </div>
      </section>
    </Stack>
  );
}
