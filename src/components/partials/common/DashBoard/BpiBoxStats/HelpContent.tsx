import { ExternalLink } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

const BPICALC_NPM_URL = "https://www.npmjs.com/package/@bpim/bpicalc";

const BpiBoxHelpContent = () => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" gap={3}>
      <Flex as="section" direction="col" gap={1}>
        <Text
          as="p"
          textStyle="strong"
          tone="primary"
          borderB
          borderColor="bpim-primary/30"
        >
          {t("dashboard.bpiBoxStats.help.scopeTitle")}
        </Text>
        <p>
          {t("dashboard.bpiBoxStats.help.scopeBefore")}
          <Text tone="warning">
            {t("dashboard.bpiBoxStats.help.scopeHighlight")}
          </Text>
          {t("dashboard.bpiBoxStats.help.scopeAfter")}
        </p>
      </Flex>

      <Flex as="section" direction="col" gap={1}>
        <Text
          as="p"
          textStyle="strong"
          tone="primary"
          borderB
          borderColor="bpim-primary/30"
        >
          {t("dashboard.bpiBoxStats.help.itemsTitle")}
        </Text>
        <Flex as="ul" listStyle="inside" direction="col" gap={1.5}>
          <li>
            <Text textStyle="strong">
              {t("dashboard.bpiBoxStats.help.periodBpiLabel")}
            </Text>
            :{t("dashboard.bpiBoxStats.help.periodBpiDesc")}
            <TextLink
              href={BPICALC_NPM_URL}
              target="_blank"
              rel="noopener noreferrer"
              mt={1}
              w="fit"
              align="center"
              gap={1}
              tone="primary"
            >
              {t("common.bpicalcLink")}
              <Box as={ExternalLink} h={3} w={3} />
            </TextLink>
          </li>
          <li>
            <Text textStyle="strong" tone="primary">
              {t("dashboard.bpiBoxStats.help.bandLabel")}
            </Text>
            : {t("dashboard.bpiBoxStats.help.bandDesc")}
            <Flex
              as="ul"
              listStyle="none"
              padL="lg"
              mt={1}
              tone="muted"
              direction="col"
              gap={1}
            >
              <li>
                ・
                <Text italic>
                  {t("dashboard.bpiBoxStats.help.bandTopLabel")}
                </Text>
                ：{t("dashboard.bpiBoxStats.help.bandTopDesc")}
              </li>
            </Flex>
          </li>
          <li>
            <Text textStyle="strong" tone="warning">
              {t("dashboard.bpiBoxStats.help.efficiencyLabel")}
            </Text>
            : {t("dashboard.bpiBoxStats.help.efficiencyDesc")}
            <Text tone="warning">
              {t("dashboard.bpiBoxStats.help.efficiencyHighlight")}
            </Text>
            {t("dashboard.bpiBoxStats.help.efficiencyAfter")}
          </li>
          <li>
            <Text textStyle="strong">
              {t("dashboard.bpiBoxStats.help.minMaxLabel")}
            </Text>
            : {t("dashboard.bpiBoxStats.help.minMaxDesc")}
          </li>
        </Flex>
      </Flex>

      <Surface variant="tint" padding="md" as="section" textStyle="caption">
        <p>{t("dashboard.bpiBoxStats.help.note1")}</p>
      </Surface>
      <Surface
        display="flex"
        variant="tint"
        padding="md"
        as="section"
        textStyle="caption"
        direction="col"
        gap={1.5}
      >
        <Flex as="p" align="start" gap={1}>
          <Text textStyle="strong" tone="danger">
            ※
          </Text>
          <Text textStyle="strong" borderB borderColor="bpim-danger/50">
            {t("dashboard.bpiBoxStats.help.warningLabel")}
          </Text>
        </Flex>
        <Text as="p" tone="muted" italic>
          {t("dashboard.bpiBoxStats.help.note2")}
        </Text>
      </Surface>
    </Flex>
  );
};

export default BpiBoxHelpContent;
