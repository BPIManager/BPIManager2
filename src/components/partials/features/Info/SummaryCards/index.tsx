import DashboardCard from "@/components/ui/complex/card/dashboard-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text, { type TextColor } from "@/components/ui/complex/typography/text";

export function SummaryCard({
  label,
  total,
  today,
  color,
}: {
  label: string;
  total: number;
  today: number;
  color: TextColor;
}) {
  const { t } = useTranslation();
  return (
    <DashboardCard>
      <Text as="p" variant="field-label" tracking="wider">
        {label}
      </Text>
      <Text
        as="p"
        variant="inherit"
        marginTop="xs"
        size="3xl"
        weight="bold"
        color={color}
      >
        {total.toLocaleString()}
      </Text>
      <Text as="p" variant="supporting" marginTop="xs">
        {t("siteInfo.summary.prevDay")}:{" "}
        <Text variant="inherit" weight="bold" color="text">
          +{today.toLocaleString()}
        </Text>
      </Text>
    </DashboardCard>
  );
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <div
      className={`w-full rounded-xl border border-bpim-border bg-bpim-surface p-5 animate-pulse ${className}`}
    >
      <div className="h-4 w-24 rounded bg-bpim-overlay mb-3" />
      <div className="h-8 w-32 rounded bg-bpim-overlay" />
    </div>
  );
}
