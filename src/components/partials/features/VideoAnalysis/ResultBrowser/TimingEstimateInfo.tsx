import { Info } from "lucide-react";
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
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

const GROUPS = [
  { key: "how", rows: ["frame", "offset", "delta"], titled: true },
  { key: "accuracy", rows: ["average", "great", "pg"], titled: true },
  { key: "notes", rows: ["window", "chord", "fps"], titled: false },
] as const;

const key = (k: string) => k as TranslationKey;

/** ずれ（ms）が推定値であることと、その求め方・精度の目安 */
export default function TimingEstimateInfo() {
  const { t } = useTranslation();
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <Info aria-hidden />
          {t("videoAnalysis.timingInfo.open")}
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-lg">
        <DialogTitle>{t("videoAnalysis.timingInfo.title")}</DialogTitle>
        <DialogDescription>
          {t("videoAnalysis.timingInfo.desc")}
        </DialogDescription>
        <Stack gap="3xl">
          {GROUPS.map((g) => (
            <Stack key={g.key} asChild gap="lg">
              <section>
                <Text as="h3" variant="muted-strong-small">
                  {t(key(`videoAnalysis.timingInfo.${g.key}`))}
                </Text>
                {g.titled ? (
                  <Stack asChild gap="lg">
                    <ol>
                      {g.rows.map((r) => (
                        <Stack key={r} asChild gap="micro">
                          <li>
                            <Text variant="inherit" size="sm" weight="bold">
                              {t(
                                key(
                                  `videoAnalysis.timingInfo.${g.key}.${r}.title`,
                                ),
                              )}
                            </Text>
                            <Text variant="supporting">
                              {t(
                                key(
                                  `videoAnalysis.timingInfo.${g.key}.${r}.desc`,
                                ),
                              )}
                            </Text>
                          </li>
                        </Stack>
                      ))}
                    </ol>
                  </Stack>
                ) : (
                  <Stack asChild gap="sm">
                    <ul className="list-disc pl-4 text-xs text-bpim-muted">
                      {g.rows.map((r) => (
                        <li key={r}>
                          {t(key(`videoAnalysis.timingInfo.${g.key}.${r}`))}
                        </li>
                      ))}
                    </ul>
                  </Stack>
                )}
              </section>
            </Stack>
          ))}
        </Stack>
      </DialogContent>
    </Dialog>
  );
}
