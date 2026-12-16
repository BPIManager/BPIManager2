import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Sparkles, ExternalLink } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const MCP_INFO_URL = `${SITE_URL}/api/mcp`;
const MCP_SETTINGS_URL = "/settings";

const McpEntryAccordion = () => {
  const { t } = useTranslation();

  const steps = [
    <>{t("import.mcp.step1")}</>,
    <>{t("import.mcp.step2")}</>,
    <>{t("import.mcp.step3")}</>,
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
          <AccordionItem value="mcp-entry">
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
                    <Box as={Sparkles} h={4} w={4} tone="primary" />
                  </Surface>
                  <span>{t("import.mcp.accordionTitle")}</span>
                </Flex>
              </AccordionTrigger>
            </Box>
            <Box asChild padX="lg" padB="lg">
              <AccordionContent>
                <Flex direction="col" gap={4}>
                  <Text as="p" textStyle="lead" prose tone="muted">
                    {t("import.mcp.desc")}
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

                  <Flex wrap="wrap" gapX={4} gapY={2}>
                    <TextLink
                      variant="inline"
                      href={MCP_INFO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      w="fit"
                      align="center"
                      gap={1}
                      textStyle="lead"
                      tone="primary"
                    >
                      {t("import.mcp.infoLinkText")}
                      <Box as={ExternalLink} h={3.5} w={3.5} />
                    </TextLink>
                    <TextLink
                      variant="inline"
                      href={MCP_SETTINGS_URL}
                      w="fit"
                      align="center"
                      gap={1}
                      textStyle="lead"
                      tone="primary"
                    >
                      {t("import.mcp.settingsLinkText")}
                    </TextLink>
                  </Flex>
                </Flex>
              </AccordionContent>
            </Box>
          </AccordionItem>
        </Box>
      </Accordion>
    </Box>
  );
};

export default McpEntryAccordion;
