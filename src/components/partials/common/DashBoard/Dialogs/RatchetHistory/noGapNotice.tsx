import { useTranslation } from "@/hooks/common/useTranslation";
import Notice from "@/components/ui/complex/feedback/notice/notice";
import HelpTooltip from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const K = "dashboard.currentBpi.ratchetHistory";

/** 推定値がベスト値と同じときの表示。伸びにくくなる条件と、その仕組みの解説 */
export const NoGapNotice = () => {
  const { t } = useTranslation();

  return (
    <Notice tone="success" title={t(`${K}.noGap`)}>
      <Flex align="start" gap={1.5}>
        <Text textStyle="body" tone="muted">
          {t(`${K}.noGapNote`)}
        </Text>
        <HelpTooltip>
          <p>{t(`${K}.mechanism.estimate`)}</p>
          <p>{t(`${K}.mechanism.low`)}</p>
          <p>{t(`${K}.mechanism.best`)}</p>
        </HelpTooltip>
      </Flex>
    </Notice>
  );
};
