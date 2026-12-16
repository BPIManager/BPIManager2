import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Smartphone, ExternalLink } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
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
          <AccordionItem value="android-app">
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
                    <Box as={Smartphone} h={4} w={4} tone="primary" />
                  </Surface>
                  <span>{t("import.android.accordionTitle")}</span>
                </Flex>
              </AccordionTrigger>
            </Box>
            <Box asChild padX="lg" padB="lg">
              <AccordionContent>
                <Flex direction="col" gap={4}>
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

                  <Box padT="sm">
                    <Flex
                      as="a"
                      inline
                      href={ANDROID_APP_URL}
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
                      <Box as={Smartphone} h={4} w={4} />
                      {t("import.android.downloadButton")}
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

export default AndroidAppAccordion;
