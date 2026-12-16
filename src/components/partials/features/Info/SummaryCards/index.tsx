import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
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
    <DashCard>
      <Text as="p" textStyle="bodyStrong" tone="muted">
        {label}
      </Text>
      <Text as="p" mt={1} textStyle="hero" className={color}>
        {total.toLocaleString()}
      </Text>
      <Text as="p" mt={1} textStyle="body" tone="muted">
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
    <Box
      w="full"
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-surface"
      p={5}
      animate="pulse"
      className={className}
    >
      <Box h={4} w={24} rounded bg="bpim-overlay" mb={3} />
      <Box h={8} w={32} rounded bg="bpim-overlay" />
    </Box>
  );
}
