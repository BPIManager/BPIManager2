import { PencilLine, ExternalLink } from "lucide-react";
import GuideAccordion from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import StepList from "@/components/ui/complex/data/step-list/step-list";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const MANUAL_ENTRY_GUIDE_URL =
  "https://x.com/BPIManager/status/2100364210698133606";

const ManualEntryAccordion = () => {
  const { t } = useTranslation();

  const steps = [
    <>{t("import.manualEntry.step1")}</>,
    <>{t("import.manualEntry.step2")}</>,
    <>{t("import.manualEntry.step3")}</>,
  ];

  return (
    <GuideAccordion
      value="manual-entry"
      icon={PencilLine}
      title={t("import.manualEntry.accordionTitle")}
      description={t("import.manualEntry.summary")}
    >
      <Text as="p" textStyle="lead" prose tone="muted">
        {t("import.manualEntry.desc")}
      </Text>

      <StepList steps={steps} />

      <TextLink
        variant="inline"
        href={MANUAL_ENTRY_GUIDE_URL}
        target="_blank"
        rel="noopener noreferrer"
        w="fit"
        align="center"
        gap={1}
        textStyle="lead"
        tone="primary"
      >
        {t("import.manualEntry.guideLinkText")}
        <Box as={ExternalLink} h={3.5} w={3.5} />
      </TextLink>
    </GuideAccordion>
  );
};

export default ManualEntryAccordion;
