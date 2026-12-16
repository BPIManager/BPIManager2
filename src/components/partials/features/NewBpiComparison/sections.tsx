import { ExternalLink } from "lucide-react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import RadarSectionChart from "@/components/partials/common/DashBoard/Radar";
import type { Props } from "./types";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

/** 新方式BPIの理論的な説明（Notion）。 */
const THEORY_URL =
  "https://app.notion.com/p/BPI-3d69989ca87a8187b66dd2345c04f1cb";
/** 新方式BPIの設計判断・経緯を追跡している GitHub issue。 */
const DESIGN_ISSUE_URL = "https://github.com/BPIManager/BPIManager2/issues/309";

export const NoticeCard = () => {
  const { t } = useTranslation();
  return (
    <Box
      asChild
      borderColor="amber-500/40"
      bg="amber-500/5"
      fontSize="sm"
      color="bpim-muted"
    >
      <DashCard>
        <p>{t("newBpi.notice")}</p>
        <Flex mt={2} wrap="wrap" gapX={4} gapY={1}>
          <Flex
            as="a"
            inline
            href={THEORY_URL}
            target="_blank"
            rel="noopener noreferrer"
            align="center"
            gap={1}
            fontWeight="medium"
            color="bpim-primary"
            _hover={{ underline: true }}
          >
            {t("newBpi.notice.theoryLink")}
            <Box as={ExternalLink} h={3} w={3} />
          </Flex>
          <Flex
            as="a"
            inline
            href={DESIGN_ISSUE_URL}
            target="_blank"
            rel="noopener noreferrer"
            align="center"
            gap={1}
            fontWeight="medium"
            color="bpim-primary"
            _hover={{ underline: true }}
          >
            {t("newBpi.notice.issueLink")}
            <Box as={ExternalLink} h={3} w={3} />
          </Flex>
        </Flex>
      </DashCard>
    </Box>
  );
};

export const SummaryCards = ({
  currentTotalBpi,
  newTotalBpi,
  comparableCount,
}: Pick<Props, "currentTotalBpi" | "newTotalBpi" | "comparableCount">) => {
  const { t } = useTranslation();
  return (
    <Grid cols={{ base: 1, sm: 3 }} gap={4}>
      <DashCard>
        <Box fontSize="xs" color="bpim-muted">
          {t("newBpi.summary.currentTotal")}
        </Box>
        <Box mt={1} fontSize="2xl" fontWeight="bold">
          {currentTotalBpi !== null ? currentTotalBpi.toFixed(2) : "—"}
        </Box>
      </DashCard>
      <DashCard>
        <Box fontSize="xs" color="bpim-muted">
          {t("newBpi.summary.newTotal")}
        </Box>
        <Box mt={1} fontSize="2xl" fontWeight="bold">
          {newTotalBpi !== null ? newTotalBpi.toFixed(2) : "—"}
        </Box>
      </DashCard>
      <DashCard>
        <Box fontSize="xs" color="bpim-muted">
          {t("newBpi.summary.songCount")}
        </Box>
        <Box mt={1} fontSize="2xl" fontWeight="bold">
          {comparableCount}
        </Box>
      </DashCard>
    </Grid>
  );
};

export const RadarComparisonCard = ({
  radarCurrent,
  radarNew,
}: Pick<Props, "radarCurrent" | "radarNew">) => {
  const { t } = useTranslation();
  if (!radarCurrent || !radarNew) return null;
  return (
    <DashCard>
      <Text as="p" mb={2} fontSize="xs" color="bpim-muted">
        {t("newBpi.radar.desc")}
      </Text>
      <RadarSectionChart data={radarCurrent} rivalData={radarNew} />
    </DashCard>
  );
};
