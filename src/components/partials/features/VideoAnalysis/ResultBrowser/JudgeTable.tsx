import { useTranslation } from "@/hooks/common/useTranslation";
import { useDeltaFormat } from "@/hooks/videoAnalysis/useDeltaFormat";
import type { JudgedNote } from "@/types/videoAnalysis/analysis";
import type { Note } from "@/types/videoAnalysis/chart";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Box
      maxH="[70vh]"
      overflow="auto"
      rounded="lg"
      border
      borderColor="bpim-border"
    >
      <Box
        asChild
        w="full"
        borderCollapse="collapse"
        fontFamily="mono"
        fontSize="xs"
        tabularNums
      >
        <table>
          <Box
            asChild
            position="sticky"
            top={0}
            bg="bpim-surface"
            color="bpim-muted"
          >
            <thead>
              <tr>
                {headers.map((h) => (
                  <Box
                    asChild
                    key={h}
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    textAlign="right"
                    fontWeight="medium"
                    _first={{ textAlign: "left" }}
                    _last={{ whitespace: "nowrap" }}
                  >
                    <th>{h}</th>
                  </Box>
                ))}
              </tr>
            </thead>
          </Box>
          <tbody>
            {rows.map(({ note, judged, screenLane }) => (
              <Box
                asChild
                key={note.index}
                cursor="pointer"
                _hover={{ bg: "bpim-overlay" }}
                _focusVisible={{ bg: "bpim-overlay", outline: "none" }}
              >
                <tr
                  tabIndex={0}
                  onClick={() => onFocus(note.index)}
                  onKeyDown={(e) => e.key === "Enter" && onFocus(note.index)}
                >
                  <Box
                    asChild
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    fontWeight="bold"
                  >
                    <td className={JUDGE_TEXT[judged.judge]}>
                      {JUDGE_NAME[judged.judge]}
                      {judged.group.length > 0 && (
                        <Text
                          color="bpim-muted"
                          title={t("videoAnalysis.browser.ambiguous")}
                        >
                          {" "}
                          ?
                        </Text>
                      )}
                    </td>
                  </Box>
                  <Box
                    asChild
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    textAlign="right"
                  >
                    <td
                      className={
                        judged.timing ? TIMING_TEXT[judged.timing] : undefined
                      }
                    >
                      {judged.timing ? TIMING_NAME[judged.timing] : ""}
                    </td>
                  </Box>
                  <Box
                    asChild
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    textAlign="right"
                  >
                    <td>{note.index}</td>
                  </Box>
                  <Box
                    asChild
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    textAlign="right"
                  >
                    <td>{note.measure}</td>
                  </Box>
                  <Box
                    asChild
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    textAlign="right"
                  >
                    <td>{+(1 + note.pos / 32).toFixed(2)}</td>
                  </Box>
                  <Box
                    asChild
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    textAlign="right"
                  >
                    <td>
                      {played && screenLane === null
                        ? "?"
                        : laneName(played ? screenLane! : note.lane)}
                      {played && note.lane !== 0 && (
                        <Text color="bpim-muted">（{note.lane}）</Text>
                      )}
                    </td>
                  </Box>
                  <Box
                    asChild
                    borderB
                    borderColor="bpim-border"
                    px={2}
                    py={1.5}
                    textAlign="right"
                  >
                    <td>{delta(judged.judge, judged.deltaMs)}</td>
                  </Box>
                </tr>
              </Box>
            ))}
          </tbody>
        </table>
      </Box>
    </Box>
  );
}
