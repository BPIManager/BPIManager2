import { useTranslation } from "@/hooks/common/useTranslation";
import type { BpiGapCause } from "@/types/stats/bpiHistory";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { formatChange } from "./types";

const K = "dashboard.currentBpi.ratchetHistory";

/** 推定値がベスト値を下回っていることと、下げていると想定される曲。右端は、その曲が推定値を下げている幅 */
export const GapAlert = ({ causes }: { causes: BpiGapCause[] }) => {
  const { t } = useTranslation();

  return (
    <Notice tone="warning" title={t(`${K}.gapAlert`)}>
      <Text textStyle="body" tone="muted">
        {t(`${K}.${causes.length > 0 ? "gapCauses" : "gapNoCause"}`)}
      </Text>
      {causes.map((cause) => (
        <Flex key={cause.title} align="center" gap={3} padY="xs">
          <Flex direction="col" flex={1} minW={0}>
            <Text textStyle="bodyStrong" tone="default" truncate>
              {cause.title}
            </Text>
            <Flex gap={3} textStyle="caption" numeric tone="muted">
              <span>EX {cause.exScore}</span>
              <span>BPI {cause.bpi.toFixed(2)}</span>
            </Flex>
          </Flex>
          <Text textStyle="heading" numeric tone="danger">
            {formatChange(-cause.loss, "bpi")}
          </Text>
        </Flex>
      ))}
    </Notice>
  );
};
