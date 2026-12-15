import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import { NOTE_FILL } from "@/constants/theme/judgeColors";
import { noteFill } from "@/constants/theme/judgeColors";
import { markStyle, type MarkInput } from "./markStyle";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

/** 見本の大きさ（譜面と同じ縮尺を少し大きくしたもの） */
const W = 56;
const H = 34;
const NOTE_W = 22;
const NOTE_H = 6;

/** 1 本のレーンに、ノーツと印を譜面と同じ描き方で置いた見本 */
function Sample({ mark, lane = 1 }: { mark: MarkInput | null; lane?: number }) {
  const x = (W - NOTE_W) / 2;
  const y = (H - NOTE_H) / 2;
  return (
    <svg
      width={W}
      height={H}
      viewBox={`0 0 ${W} ${H}`}
      className="shrink-0 rounded-md"
      aria-hidden
    >
      <rect width={W} height={H} className={NOTE_FILL.lane} />
      {mark && (
        <rect
          x={x - 3}
          y={y - 4}
          width={NOTE_W + 6}
          height={NOTE_H + 8}
          rx={2.5}
          {...markStyle(mark)}
        />
      )}
      <rect
        x={x}
        y={y}
        width={NOTE_W}
        height={NOTE_H}
        className={noteFill(lane)}
      />
    </svg>
  );
}

type Row = {
  key: string;
  samples: { mark: MarkInput | null; lane?: number; label?: string }[];
};

const GROUPS: { key: string; rows: Row[] }[] = [
  {
    key: "fill",
    rows: [
      {
        key: "gr",
        samples: [{ mark: { judge: "gr", timing: null, ambiguous: false } }],
      },
      {
        key: "gd",
        samples: [{ mark: { judge: "gd", timing: null, ambiguous: false } }],
      },
      {
        key: "bd",
        samples: [{ mark: { judge: "bd", timing: null, ambiguous: false } }],
      },
      {
        key: "poor",
        samples: [{ mark: { judge: "poor", timing: null, ambiguous: false } }],
      },
    ],
  },
  {
    key: "stroke",
    rows: [
      {
        key: "fast",
        samples: [
          { mark: { judge: "gr", timing: "fast", ambiguous: false } },
          { mark: { judge: "gd", timing: "fast", ambiguous: false } },
        ],
      },
      {
        key: "slow",
        samples: [
          { mark: { judge: "gr", timing: "slow", ambiguous: false } },
          { mark: { judge: "gd", timing: "slow", ambiguous: false } },
        ],
      },
    ],
  },
  {
    key: "other",
    rows: [
      {
        key: "ambiguous",
        samples: [{ mark: { judge: "gr", timing: "?", ambiguous: true } }],
      },
      {
        key: "notes",
        samples: [
          { mark: null, lane: 0 },
          { mark: null, lane: 1 },
          { mark: null, lane: 2 },
        ],
      },
    ],
  },
];

const key = (k: string) => k as TranslationKey;

/** 譜面の色分けの見方。塗り・枠・点線の意味を、譜面と同じ描き方の見本で示す */
export default function ColorLegend() {
  const { t } = useTranslation();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <CircleHelp aria-hidden />
          {t("videoAnalysis.legend.open")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogTitle>{t("videoAnalysis.legend.title")}</DialogTitle>
        <DialogDescription>{t("videoAnalysis.legend.desc")}</DialogDescription>
        <Stack gap="3xl">
          {GROUPS.map((g) => (
            <Stack key={g.key} asChild gap="lg">
              <section>
                <Text as="h3" variant="muted-strong-small">
                  {t(key(`videoAnalysis.legend.${g.key}`))}
                </Text>
                <Stack asChild gap="lg">
                  <ul>
                    {g.rows.map((r) => (
                      <Inline key={r.key} asChild align="center" gap="lg">
                        <li>
                          <Inline asChild gap="sm">
                            <span>
                              {r.samples.map((s, i) => (
                                <Sample key={i} mark={s.mark} lane={s.lane} />
                              ))}
                            </span>
                          </Inline>
                          <Stack asChild gap="micro" minWidth="0">
                            <span>
                              <Text variant="inherit" size="sm" weight="bold">
                                {t(key(`videoAnalysis.legend.${r.key}.title`))}
                              </Text>
                              <Text variant="supporting">
                                {t(key(`videoAnalysis.legend.${r.key}.desc`))}
                              </Text>
                            </span>
                          </Stack>
                        </li>
                      </Inline>
                    ))}
                  </ul>
                </Stack>
              </section>
            </Stack>
          ))}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
