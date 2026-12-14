import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Sparkles, ExternalLink } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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
    <Accordion
      type="single"
      collapsible
      className="mt-4 overflow-hidden rounded-xl border border-bpim-border bg-bpim-surface-2/40 backdrop-blur-sm"
    >
      <AccordionItem value="mcp-entry" className="border-none">
        <AccordionTrigger className="px-5 py-2 text-sm font-bold text-bpim-text hover:bg-bpim-primary/5 hover:no-underline [&>svg]:text-bpim-muted">
          <Inline gap="lg" align="center">
            <div className="rounded-full bg-bpim-primary/10 p-1.5">
              <Sparkles className="h-4 w-4 text-bpim-primary" />
            </div>
            <span>{t("import.mcp.accordionTitle")}</span>
          </Inline>
        </AccordionTrigger>
        <AccordionContent className="px-5 pb-5">
          <Stack gap="xl">
            <Text
              variant="inherit"
              as="p"
              size="13px"
              color="muted"
              leading="relaxed"
            >
              {t("import.mcp.desc")}
            </Text>

            <Stack asChild gap="lg">
              <ol>
                {steps.map((text, i) => (
                  <Inline asChild align="start" gap="lg">
                    <li
                      key={i}
                      className="text-[13px] leading-relaxed text-bpim-text"
                    >
                      <Inline
                        asChild
                        align="center"
                        justify="center"
                        radius="full"
                      >
                        <Text
                          width="5"
                          className="h-5 bg-bpim-primary shadow-sm shadow-bpim-primary/20"
                          variant="inherit"
                          size="10px"
                          weight="black"
                          color="background"
                          noShrink
                        >
                          {i + 1}
                        </Text>
                      </Inline>
                      <div className="pt-0.5">{text}</div>
                    </li>
                  </Inline>
                ))}
              </ol>
            </Stack>

            <Inline gapX="2xl" gapY="md" wrap align="stretch">
              <Inline asChild inline align="center" gap="xs">
                <Text
                  href={MCP_INFO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  width="fit"
                  underline
                  decorationColor="primary-soft"
                  underlineOffset="4"
                  transition="colors"
                  hoverDecorationColor="primary"
                  variant="inherit"
                  as="a"
                  size="13px"
                  color="primary"
                >
                  {t("import.mcp.infoLinkText")}
                  <ExternalLink className="h-3.5 w-3.5" />
                </Text>
              </Inline>
              <Inline asChild inline align="center" gap="xs">
                <Text
                  href={MCP_SETTINGS_URL}
                  width="fit"
                  underline
                  decorationColor="primary-soft"
                  underlineOffset="4"
                  transition="colors"
                  hoverDecorationColor="primary"
                  variant="inherit"
                  as="a"
                  size="13px"
                  color="primary"
                >
                  {t("import.mcp.settingsLinkText")}
                </Text>
              </Inline>
            </Inline>
          </Stack>
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};

export default McpEntryAccordion;
