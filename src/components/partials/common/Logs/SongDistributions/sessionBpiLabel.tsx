import { ExternalLink } from "lucide-react";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import { useTranslation } from "@/hooks/common/useTranslation";

const BPICALC_NPM_URL = "https://www.npmjs.com/package/@bpim/bpicalc";

/** 「今日のBPI」の見出しと、計算のしかたの説明 */
const SessionBpiLabel = ({ withHelp }: { withHelp: boolean }) => {
  const { t } = useTranslation();
  return (
    <Flex align="center" gap={1}>
      {t("logs.summary.batchBpi")}
      {withHelp && (
        <HelpTooltip>
          <p>{t("logs.summary.batchBpi.tooltip")}</p>
          <TextLink
            href={BPICALC_NPM_URL}
            target="_blank"
            rel="noopener noreferrer"
            mt={1}
            align="center"
            gap={1}
            tone="primary"
          >
            {t("common.bpicalcLink")}
            <Box as={ExternalLink} h={3} w={3} />
          </TextLink>
        </HelpTooltip>
      )}
    </Flex>
  );
};

export default SessionBpiLabel;
