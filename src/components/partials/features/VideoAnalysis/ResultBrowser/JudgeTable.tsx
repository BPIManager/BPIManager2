import { useTranslation } from "@/hooks/common/useTranslation";
import { useDeltaFormat } from "@/hooks/videoAnalysis/useDeltaFormat";
import type { JudgedNote } from "@/types/videoAnalysis/analysis";
import type { Note } from "@/types/videoAnalysis/chart";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

type Row = { note: Note; judged: JudgedNote; screenLane: number | null };
type Props = { rows: Row[]; played: boolean; onFocus: (index: number) => void };

const JUDGE_NAME = {
  pg: "PGREAT",
  gr: "GREAT",
  gd: "GOOD",
  bd: "BAD",
  poor: "POOR",
} as const;
const TIMING_NAME = { fast: "FAST", slow: "SLOW", "?": "?" } as const;

/** 判定の一覧。行を押すと譜面のその位置へ移る */
export default function JudgeTable({ rows, played, onFocus }: Props) {
  const { t } = useTranslation();
  const delta = useDeltaFormat();
  const laneName = (l: number) =>
    l === 0 ? t("videoAnalysis.lane.scratch") : String(l);
  const headers = [
    t("videoAnalysis.browser.judge"),
    "F/S",
    "#",
    t("videoAnalysis.browser.measure"),
    t("videoAnalysis.browser.beat"),
    t("videoAnalysis.browser.lane"),
    t("videoAnalysis.browser.offset"),
  ];
  return (
    <div className="max-h-[70vh] overflow-auto rounded-lg border border-bpim-border">
      <table className="w-full border-collapse font-mono text-xs tabular-nums">
        <thead className="sticky top-0 bg-bpim-surface text-bpim-muted">
          <tr>
            {headers.map((h) => (
              <th
                key={h}
                className="border-b border-bpim-border px-2 py-1.5 text-right font-medium first:text-left last:whitespace-nowrap"
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(({ note, judged, screenLane }) => (
            <tr
              key={note.index}
              tabIndex={0}
              onClick={() => onFocus(note.index)}
              onKeyDown={(e) => e.key === "Enter" && onFocus(note.index)}
              className="cursor-pointer hover:bg-bpim-overlay focus-visible:bg-bpim-overlay focus-visible:outline-none"
            >
              <td
                className={cn(
                  "border-b border-bpim-border px-2 py-1.5 font-bold",
                  JUDGE_TEXT[judged.judge],
                )}
              >
                {JUDGE_NAME[judged.judge]}
                {judged.group.length > 0 && (
                  <Text
                    title={t("videoAnalysis.browser.ambiguous")}
                    variant="inherit"
                    color="muted"
                  >
                    {" "}
                    ?
                  </Text>
                )}
              </td>
              <td
                className={cn(
                  "border-b border-bpim-border px-2 py-1.5 text-right",
                  judged.timing && TIMING_TEXT[judged.timing],
                )}
              >
                {judged.timing ? TIMING_NAME[judged.timing] : ""}
              </td>
              <td className="border-b border-bpim-border px-2 py-1.5 text-right">
                {note.index}
              </td>
              <td className="border-b border-bpim-border px-2 py-1.5 text-right">
                {note.measure}
              </td>
              <td className="border-b border-bpim-border px-2 py-1.5 text-right">
                {+(1 + note.pos / 32).toFixed(2)}
              </td>
              <td className="border-b border-bpim-border px-2 py-1.5 text-right">
                {played && screenLane === null
                  ? "?"
                  : laneName(played ? screenLane! : note.lane)}
                {played && note.lane !== 0 && (
                  <Text variant="inherit" color="muted">
                    （{note.lane}）
                  </Text>
                )}
              </td>
              <td className="border-b border-bpim-border px-2 py-1.5 text-right">
                {delta(judged.judge, judged.deltaMs)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
