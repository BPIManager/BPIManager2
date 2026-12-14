import { FlaskConical } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline } from "@/components/ui/complex/layout/layout";

/** α版のあいだ、使う前に知っておいてほしい制約 */
const ALPHA_LIMITS = [
  "videoAnalysis.alpha.load",
  "videoAnalysis.alpha.skin",
  "videoAnalysis.alpha.report",
] as const;

function Limits() {
  const { t } = useTranslation();
  return (
    <>
      <ul className="list-disc pl-4">
        {ALPHA_LIMITS.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </ul>
      <p>{t("videoAnalysis.alpha.announce")}</p>
    </>
  );
}

/**
 * α版（開発中）であることと、その制約。
 * folded は解析中・結果の画面用で、読み込む前の画面で一度見せた内容を畳んで置く
 */
export default function AlphaNotice({ folded = false }: { folded?: boolean }) {
  const { t } = useTranslation();
  if (folded)
    return (
      <Accordion
        type="single"
        collapsible
        className="rounded-xl border border-bpim-border px-4"
      >
        <AccordionItem value="alpha" className="border-b-0">
          <AccordionTrigger className="gap-2 text-sm">
            <Inline asChild gap="md" align="center">
              <span>
                <FlaskConical className="h-4 w-4 text-bpim-info" aria-hidden />
                {t("videoAnalysis.alpha.title")}
              </span>
            </Inline>
          </AccordionTrigger>
          <AccordionContent className="flex flex-col gap-2 text-sm text-bpim-muted">
            <Limits />
          </AccordionContent>
        </AccordionItem>
      </Accordion>
    );
  return (
    <Alert variant="info">
      <FlaskConical aria-hidden />
      <AlertTitle>{t("videoAnalysis.alpha.title")}</AlertTitle>
      <AlertDescription>
        <Limits />
      </AlertDescription>
    </Alert>
  );
}
