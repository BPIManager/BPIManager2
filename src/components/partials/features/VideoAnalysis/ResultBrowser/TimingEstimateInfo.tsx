import { Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";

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
        <DialogDescription>{t("videoAnalysis.timingInfo.desc")}</DialogDescription>
        <div className="flex flex-col gap-6">
          {GROUPS.map((g) => (
            <section key={g.key} className="flex flex-col gap-3">
              <h3 className="text-xs font-bold text-bpim-muted">{t(key(`videoAnalysis.timingInfo.${g.key}`))}</h3>
              {g.titled ? (
                <ol className="flex flex-col gap-3">
                  {g.rows.map((r) => (
                    <li key={r} className="flex flex-col gap-0.5">
                      <span className="text-sm font-bold">{t(key(`videoAnalysis.timingInfo.${g.key}.${r}.title`))}</span>
                      <span className="text-xs text-bpim-muted">{t(key(`videoAnalysis.timingInfo.${g.key}.${r}.desc`))}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <ul className="flex list-disc flex-col gap-1.5 pl-4 text-xs text-bpim-muted">
                  {g.rows.map((r) => (
                    <li key={r}>{t(key(`videoAnalysis.timingInfo.${g.key}.${r}`))}</li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
