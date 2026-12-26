import { Smartphone, ExternalLink } from "lucide-react";
import GuideAccordion from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import { Button } from "@/components/ui/button";
import StepList from "@/components/ui/complex/data/step-list/step-list";
import { useTranslation } from "@/hooks/common/useTranslation";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const ANDROID_APP_URL = "https://github.com/BPIManager/BPIM2-Flutter/releases";

const AndroidAppAccordion = () => {
  const { t } = useTranslation();

  const steps = [
    <>
      <TextLink
        variant="inline"
        href={ANDROID_APP_URL}
        target="_blank"
        rel="noopener noreferrer"
        tone="primary"
      >
        {t("import.android.step1.linkText")}
      </TextLink>
      {t("import.android.step1.suffix")}
    </>,
    <>{t("import.android.step2")}</>,
    <>{t("import.android.step3")}</>,
  ];

  return (
    <GuideAccordion
      value="android-app"
      icon={Smartphone}
      title={t("import.android.accordionTitle")}
      description={t("import.android.summary")}
    >
      <Notice tone="warning">
        <Flex direction="col" gap={2}>
          <p>{t("import.android.warning.main")}</p>
          <Text as="p" textStyle="body" tone="muted">
            {t("import.android.warning.sourcePrefix")}{" "}
            <TextLink
              variant="inline"
              href="https://github.com/BPIManager/BPIM2-Flutter"
              target="_blank"
              rel="noopener noreferrer"
              align="center"
              gap={0.5}
              tone="default"
            >
              GitHub <Box as={ExternalLink} h={3} w={3} />
            </TextLink>{" "}
            {t("import.android.warning.sourceSuffix")}
          </Text>
        </Flex>
      </Notice>

      <Text as="p" textStyle="lead" prose tone="muted">
        {t("import.android.desc")}
        <Text mx={1} textStyle="strong" tone="default">
          {t("import.android.descHighlight")}
        </Text>
        {t("import.android.descSuffix")}
      </Text>

      <StepList steps={steps} />

      <Box padT="sm">
        <Button variant="soft" size="lg" asChild>
          <a href={ANDROID_APP_URL} target="_blank" rel="noopener noreferrer">
            <Box as={Smartphone} h={4} w={4} />
            {t("import.android.downloadButton")}
          </a>
        </Button>
      </Box>
    </GuideAccordion>
  );
};

export default AndroidAppAccordion;
