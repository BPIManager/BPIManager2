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
import Text from "@/components/ui/complex/layout/box/text";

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
      mt={4}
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
              px={5}
              py={2}
              fontSize="sm"
              fontWeight="bold"
              color="bpim-text"
              _hover={{ bg: "bpim-primary/5", noUnderline: true }}
              _svgChild={{ color: "bpim-muted" }}
            >
              <AccordionTrigger>
                <Flex align="center" gap={3}>
                  <Box rounded="full" bg="bpim-primary/10" p={1.5}>
                    <Box as={Sparkles} h={4} w={4} color="bpim-primary" />
                  </Box>
                  <span>{t("import.mcp.accordionTitle")}</span>
                </Flex>
              </AccordionTrigger>
            </Box>
            <Box asChild px={5} pb={5}>
              <AccordionContent>
                <Flex direction="col" gap={4}>
                  <Text
                    as="p"
                    fontSize="sm"
                    leading="relaxed"
                    color="bpim-muted"
                  >
                    {t("import.mcp.desc")}
                  </Text>

                  <Flex as="ol" direction="col" gap={3}>
                    {steps.map((text, i) => (
                      <Flex
                        as="li"
                        key={i}
                        align="start"
                        gap={3}
                        fontSize="sm"
                        leading="relaxed"
                        color="bpim-text"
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
                          fontSize="2xs"
                          fontWeight="black"
                          color="bpim-bg"
                          shadow="sm"
                          shadowColor="bpim-primary/20"
                        >
                          {i + 1}
                        </Flex>
                        <Box pt={0.5}>{text}</Box>
                      </Flex>
                    ))}
                  </Flex>

                  <Flex wrap="wrap" gapX={5} gapY={2}>
                    <Flex
                      as="a"
                      inline
                      href={MCP_INFO_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      w="fit"
                      align="center"
                      gap={1}
                      fontSize="sm"
                      color="bpim-primary"
                      underline
                      decorationColor="bpim-primary/30"
                      underlineOffset={4}
                      transition="colors"
                      _hover={{ decorationColor: "bpim-primary" }}
                    >
                      {t("import.mcp.infoLinkText")}
                      <Box as={ExternalLink} h={3.5} w={3.5} />
                    </Flex>
                    <Flex
                      as="a"
                      inline
                      href={MCP_SETTINGS_URL}
                      w="fit"
                      align="center"
                      gap={1}
                      fontSize="sm"
                      color="bpim-primary"
                      underline
                      decorationColor="bpim-primary/30"
                      underlineOffset={4}
                      transition="colors"
                      _hover={{ decorationColor: "bpim-primary" }}
                    >
                      {t("import.mcp.settingsLinkText")}
                    </Flex>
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
