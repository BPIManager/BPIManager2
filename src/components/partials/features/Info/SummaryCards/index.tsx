import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

export function SummaryCard({
  label,
  total,
  today,
  color,
}: {
  label: string;
  total: number;
  today: number;
  color: string;
}) {
  const { t } = useTranslation();
  return (
    <DashCard gap={1}>
      <Text as="p" textStyle="bodyStrong" tone="muted">
        {label}
      </Text>
      <Text as="p" textStyle="hero" className={color}>
        {total.toLocaleString()}
      </Text>
      <Text as="p" textStyle="body" tone="muted">
        {t("siteInfo.summary.prevDay")}:{" "}
        <Text textStyle="strong" tone="default">
          +{today.toLocaleString()}
        </Text>
      </Text>
    </DashCard>
  );
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <Flex
      direction="col"
      gap={3}
      w="full"
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-surface"
      pad="lg"
      animate="pulse"
      className={className}
    >
      <Swatch paint="track" shape="bar" h={4} w={24} />
      <Swatch paint="track" shape="bar" h={8} w={32} />
    </Flex>
  );
}
