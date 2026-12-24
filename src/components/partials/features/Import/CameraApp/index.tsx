import { Camera, ExternalLink, Info } from "lucide-react";
import GuideAccordion from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import { Button } from "@/components/ui/button";
import StepList from "@/components/ui/complex/data/step-list/step-list";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  BPIM2_CAMERA_SOURCE_URL,
  BPIM2_CAMERA_URL,
} from "@/constants/site/camera";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

/** リザルト画面を撮影して1曲ずつ登録する BPIM2 Camera の案内 */
const CameraAppAccordion = () => {
  const { t } = useTranslation();

  const steps = [
    <>
      <TextLink
        variant="inline"
        href={BPIM2_CAMERA_URL}
        target="_blank"
        rel="noopener noreferrer"
        tone="primary"
      >
        {t("import.camera.step1.linkText")}
      </TextLink>
      {t("import.camera.step1.suffix")}
    </>,
    <>{t("import.camera.step2")}</>,
    <>{t("import.camera.step3")}</>,
  ];

  return (
    <GuideAccordion
      value="camera-app"
      icon={Camera}
      title={t("import.camera.accordionTitle")}
      description={t("import.camera.summary")}
    >
      <Text as="p" textStyle="lead" prose tone="muted">
        {t("import.camera.desc")}
      </Text>

      <StepList steps={steps} />

      <Surface
        display="flex"
        variant="sunken"
        padding="lg"
        gap={3}
        textStyle="body"
        prose
        tone="muted"
      >
        <Box as={Info} mt={0.5} h={4} w={4} shrink={0} tone="primary" />
        <Flex direction="col" gap={1}>
          <p>{t("import.camera.note")}</p>
          <TextLink
            variant="inline"
            href={BPIM2_CAMERA_SOURCE_URL}
            target="_blank"
            rel="noopener noreferrer"
            align="center"
            gap={0.5}
            tone="default"
          >
            GitHub <Box as={ExternalLink} h={3} w={3} />
          </TextLink>
        </Flex>
      </Surface>

      <Box padT="sm">
        <Button variant="soft" size="lg" asChild>
          <a href={BPIM2_CAMERA_URL} target="_blank" rel="noopener noreferrer">
            <Box as={Camera} h={4} w={4} />
            {t("import.camera.openButton")}
          </a>
        </Button>
      </Box>
    </GuideAccordion>
  );
};

export default CameraAppAccordion;
