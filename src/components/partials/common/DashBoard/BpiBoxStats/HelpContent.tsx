import { ExternalLink } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const BPICALC_NPM_URL = "https://www.npmjs.com/package/@bpim/bpicalc";

const BpiBoxHelpContent = () => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" gap={3}>
      <section>
        <Text
          as="p"
          fontWeight="bold"
          color="bpim-primary"
          borderB
          borderColor="bpim-primary/30"
          mb={1}
        >
          {t("dashboard.bpiBoxStats.help.scopeTitle")}
        </Text>
        <p>
          {t("dashboard.bpiBoxStats.help.scopeBefore")}
          <Text color="bpim-warning">
            {t("dashboard.bpiBoxStats.help.scopeHighlight")}
          </Text>
          {t("dashboard.bpiBoxStats.help.scopeAfter")}
        </p>
      </section>

      <section>
        <Text
          as="p"
          fontWeight="bold"
          color="bpim-primary"
          borderB
          borderColor="bpim-primary/30"
          mb={1}
        >
          {t("dashboard.bpiBoxStats.help.itemsTitle")}
        </Text>
        <Flex as="ul" listStyle="inside" direction="col" gap={1.5}>
          <li>
            <Text fontWeight="bold">
              {t("dashboard.bpiBoxStats.help.periodBpiLabel")}
            </Text>
            :{t("dashboard.bpiBoxStats.help.periodBpiDesc")}
            <Flex
              as="a"
              href={BPICALC_NPM_URL}
              target="_blank"
              rel="noopener noreferrer"
              mt={1}
              w="fit"
              align="center"
              gap={1}
              fontWeight="medium"
              color="bpim-primary"
              _hover={{ underline: true }}
            >
              {t("common.bpicalcLink")}
              <Box as={ExternalLink} h={3} w={3} />
            </Flex>
          </li>
          <li>
            <Text fontWeight="bold" color="bpim-primary">
              {t("dashboard.bpiBoxStats.help.bandLabel")}
            </Text>
            : {t("dashboard.bpiBoxStats.help.bandDesc")}
            <Flex
              as="ul"
              listStyle="none"
              pl={4}
              mt={1}
              color="bpim-muted"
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
            <Text fontWeight="bold" color="bpim-warning">
              {t("dashboard.bpiBoxStats.help.efficiencyLabel")}
            </Text>
            : {t("dashboard.bpiBoxStats.help.efficiencyDesc")}
            <Text color="bpim-warning">
              {t("dashboard.bpiBoxStats.help.efficiencyHighlight")}
            </Text>
            {t("dashboard.bpiBoxStats.help.efficiencyAfter")}
          </li>
          <li>
            <Text fontWeight="bold">
              {t("dashboard.bpiBoxStats.help.minMaxLabel")}
            </Text>
            : {t("dashboard.bpiBoxStats.help.minMaxDesc")}
          </li>
        </Flex>
      </section>

      <Box as="section" bg="bpim-overlay/40" p={2} rounded fontSize="2xs">
        <p>{t("dashboard.bpiBoxStats.help.note1")}</p>
      </Box>
      <Flex
        as="section"
        bg="bpim-overlay/40"
        p={2}
        rounded
        fontSize="2xs"
        direction="col"
        gap={1.5}
      >
        <Flex as="p" align="start" gap={1}>
          <Text color="bpim-danger" fontWeight="bold">
            ※
          </Text>
          <Text fontWeight="bold" borderB borderColor="bpim-danger/50">
            {t("dashboard.bpiBoxStats.help.warningLabel")}
          </Text>
        </Flex>
        <Text as="p" color="bpim-muted" italic>
          {t("dashboard.bpiBoxStats.help.note2")}
        </Text>
      </Flex>
    </Flex>
  );
};

export default BpiBoxHelpContent;
