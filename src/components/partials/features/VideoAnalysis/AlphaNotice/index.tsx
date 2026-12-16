import { FlaskConical } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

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
      <Box as="ul" listStyle="disc" pl={4}>
        {ALPHA_LIMITS.map((key) => (
          <li key={key}>{t(key)}</li>
        ))}
      </Box>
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
      <Box asChild rounded="xl" border borderColor="bpim-border" px={4}>
        <Accordion type="single" collapsible>
          <Box asChild borderB={0}>
            <AccordionItem value="alpha">
              <Box asChild gap={2} fontSize="sm">
                <AccordionTrigger>
                  <Flex as="span" align="center" gap={2}>
                    <Box
                      as={FlaskConical}
                      h={4}
                      w={4}
                      color="bpim-info"
                      aria-hidden
                    />
                    {t("videoAnalysis.alpha.title")}
                  </Flex>
                </AccordionTrigger>
              </Box>
              <Flex
                asChild
                direction="col"
                gap={2}
                fontSize="sm"
                color="bpim-muted"
              >
                <AccordionContent>
                  <Limits />
                </AccordionContent>
              </Flex>
            </AccordionItem>
          </Box>
        </Accordion>
      </Box>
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
