import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Camera, ExternalLink, Info } from "lucide-react";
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
    <Box
      asChild
      overflow="hidden"
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-surface-2/40"
      backdropBlur="sm"
    >
      <Accordion type="single" collapsible>
        <Box asChild borderStyle="none">
          <AccordionItem value="camera-app">
            <Box
              asChild
              padX="lg"
              padY="sm"
              textStyle="heading"
              tone="default"
              _hover={{ bg: "bpim-primary/5", noUnderline: true }}
              _svgChild={{ color: "bpim-muted" }}
            >
              <AccordionTrigger>
                <Flex align="center" gap={3}>
                  <Surface variant="accent" padding="xs" shape="pill">
                    <Box as={Camera} h={4} w={4} tone="primary" />
                  </Surface>
                  <span>{t("import.camera.accordionTitle")}</span>
                </Flex>
              </AccordionTrigger>
            </Box>
            <Box asChild padX="lg" padB="lg">
              <AccordionContent>
                <Flex direction="col" gap={4}>
                  <Text as="p" textStyle="lead" prose tone="muted">
                    {t("import.camera.desc")}
                  </Text>

                  <Flex as="ol" direction="col" gap={3}>
                    {steps.map((text, i) => (
                      <Flex
                        as="li"
                        key={i}
                        align="start"
                        gap={3}
                        textStyle="lead"
                        prose
                        tone="default"
                      >
                        <Flex
                          as="span"
                          h={5}
                          w={5}
                          shrink={0}
                          align="center"
                          justify="center"
                          rounded="full"
                          bg="bpim-primary"
                          textStyle="label"
                          tone="inverse"
                          shadow="sm"
                          shadowColor="bpim-primary/20"
                        >
                          {i + 1}
                        </Flex>
                        <Box padT="xs">{text}</Box>
                      </Flex>
                    ))}
                  </Flex>

                  <Surface
                    display="flex"
                    variant="sunken"
                    padding="lg"
                    gap={3}
                    textStyle="body"
                    prose
                    tone="muted"
                  >
                    <Box
                      as={Info}
                      mt={0.5}
                      h={4}
                      w={4}
                      shrink={0}
                      tone="primary"
                    />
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
                    <Flex
                      as="a"
                      inline
                      href={BPIM2_CAMERA_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      align="center"
                      gap={2}
                      rounded="lg"
                      border
                      borderColor="bpim-primary"
                      bg="bpim-primary/10"
                      padX="lg"
                      padY="sm"
                      textStyle="heading"
                      tone="primary"
                      transition="all"
                      _hover={{ bg: "bpim-primary", color: "bpim-bg" }}
                      _active={{ scale: 95 }}
                    >
                      <Box as={Camera} h={4} w={4} />
                      {t("import.camera.openButton")}
                    </Flex>
                  </Box>
                </Flex>
              </AccordionContent>
            </Box>
          </AccordionItem>
        </Box>
      </Accordion>
    </Box>
  );
};

export default CameraAppAccordion;
