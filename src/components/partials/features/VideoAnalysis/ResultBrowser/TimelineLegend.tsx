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
import { JUDGE_FILL } from "@/constants/theme/judgeColors";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

const W = 56;
const H = 34;

/** 判定の推移と同じ描き方の見本 */
const SAMPLES: Record<string, React.ReactNode> = {
  dots: (
    <>
      <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="stroke-bpim-muted" />
      <rect x="12" y="9" width="3" height="4" className={JUDGE_FILL.gr} />
      <rect
        x="24"
        y="15"
        width="3"
        height="4"
        className={JUDGE_FILL.pg}
        opacity={0.35}
      />
      <rect x="38" y="23" width="3" height="4" className={JUDGE_FILL.gd} />
    </>
  ),
  average: (
    <>
      <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="stroke-bpim-muted" />
      <path
        d={`M4 ${H / 2 + 4} C18 ${H / 2 - 8}, 32 ${H / 2 + 8}, 52 ${H / 2 - 3}`}
        fill="none"
        strokeWidth="2"
        className="stroke-bpim-text"
      />
    </>
  ),
  band: (
    <>
      <rect x="0" y="9" width={W} height="16" className="fill-bpim-surface-2" />
      <rect
        x="0"
        y="13"
        width={W}
        height="8"
        className="fill-bpim-border"
        opacity={0.5}
      />
      <line x1="0" x2={W} y1={H / 2} y2={H / 2} className="stroke-bpim-muted" />
    </>
  ),
  bars: (
    <>
      <rect x="10" y="10" width="10" height="24" className="fill-bpim-border" />
      <rect x="24" y="4" width="10" height="30" className="fill-bpim-border" />
      <rect x="38" y="14" width="10" height="20" className="fill-bpim-border" />
    </>
  ),
  loss: (
    <>
      <rect x="10" y="10" width="10" height="24" className="fill-bpim-border" />
      <rect x="10" y="26" width="10" height="4" className={JUDGE_FILL.gd} />
      <rect x="10" y="30" width="10" height="4" className={JUDGE_FILL.poor} />
      <rect x="24" y="4" width="10" height="30" className="fill-bpim-border" />
      <rect x="24" y="24" width="10" height="10" className={JUDGE_FILL.gr} />
    </>
  ),
};

const GROUPS = [
  { key: "timing", rows: ["dots", "average", "band"] },
  { key: "measures", rows: ["bars", "loss"] },
] as const;

const key = (k: string) => k as TranslationKey;

/** 判定の推移の見方。点・線・帯・棒の意味を、グラフと同じ描き方の見本で示す */
export default function TimelineLegend() {
  const { t } = useTranslation();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <CircleHelp aria-hidden />
          {t("videoAnalysis.timeline.legend.open")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogTitle>{t("videoAnalysis.timeline.legend.title")}</DialogTitle>
        <DialogDescription>
          {t("videoAnalysis.timeline.legend.desc")}
        </DialogDescription>
        <Stack gap="3xl">
          {GROUPS.map((g) => (
            <Stack asChild gap="lg">
              <section key={g.key}>
                <Text as="h3" variant="muted-strong-small">
                  {t(key(`videoAnalysis.timeline.legend.${g.key}`))}
                </Text>
                <Stack asChild gap="lg">
                  <ul>
                    {g.rows.map((r) => (
                      <Inline asChild align="center" gap="lg">
                        <li key={r}>
                          <svg
                            width={W}
                            height={H}
                            viewBox={`0 0 ${W} ${H}`}
                            className="shrink-0 rounded-md bg-bpim-surface"
                            aria-hidden
                          >
                            {SAMPLES[r]}
                          </svg>
                          <Stack asChild gap="micro" minWidth="0">
                            <span>
                              <Text variant="inherit" size="sm" weight="bold">
                                {t(
                                  key(
                                    `videoAnalysis.timeline.legend.${r}.title`,
                                  ),
                                )}
                              </Text>
                              <Text variant="supporting">
                                {t(
                                  key(
                                    `videoAnalysis.timeline.legend.${r}.desc`,
                                  ),
                                )}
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
