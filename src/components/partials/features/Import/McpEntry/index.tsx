import { Sparkles, ExternalLink } from "lucide-react";
import GuideAccordion from "@/components/ui/complex/navigation/guide-accordion/guide-accordion";
import StepList from "@/components/ui/complex/data/step-list/step-list";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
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
    <GuideAccordion
      value="mcp-entry"
      icon={Sparkles}
      title={t("import.mcp.accordionTitle")}
      description={t("import.mcp.summary")}
    >
      <Text as="p" textStyle="lead" prose tone="muted">
        {t("import.mcp.desc")}
      </Text>

      <StepList steps={steps} />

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
    </GuideAccordion>
  );
};

export default McpEntryAccordion;
