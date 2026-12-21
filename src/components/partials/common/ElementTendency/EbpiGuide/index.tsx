import type { ReactNode } from "react";
import { CircleHelp } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { AverageComparison, ShareChart } from "./example";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Flex
      as="section"
      direction="col"
      gap={2}
      textStyle="lead"
      prose
      tone="muted"
    >
      <Text as="h3" textStyle="strong" tone="default">
        {title}
      </Text>
      {children}
    </Flex>
  );
}

/** eBPI の説明を開くボタン */
function EbpiGuide() {
  const { t } = useTranslation();
  return (
    <ResponsiveSheet
      size="lg"
      title={t("tendency.guide.title")}
      description={t("tendency.guide.desc")}
      gap={6}
      trigger={
        <Box asChild h={9} shrink={0} textStyle="strong">
          <Button variant="outline">
            <Box as={CircleHelp} h={4} w={4} aria-hidden="true" />
            {t("tendency.guide.title")}
          </Button>
        </Box>
      }
    >
      <Section title={t("tendency.guide.s1.title")}>
        <p>{t("tendency.guide.s1.p1")}</p>
        <ShareChart />
        <p>{t("tendency.guide.s1.p2")}</p>
      </Section>
      <Section title={t("tendency.guide.s2.title")}>
        <p>{t("tendency.guide.s2.p1")}</p>
        <AverageComparison />
        <Text as="p" textStyle="body">
          {t("tendency.guide.s2.note")}
        </Text>
      </Section>
      <Section title={t("tendency.guide.s3.title")}>
        <p>{t("tendency.guide.s3.p")}</p>
      </Section>
      <Section title={t("tendency.guide.s4.title")}>
        <p>{t("tendency.guide.s4.p")}</p>
      </Section>
    </ResponsiveSheet>
  );
}

export default EbpiGuide;
