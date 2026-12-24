import DashCard, {
  type CardHue,
} from "@/components/ui/complex/layout/dash-card/dash-card";
import { useTranslation } from "@/hooks/common/useTranslation";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import CardFigure from "@/components/ui/complex/data/card-figure/card-figure";

export function SummaryCard({
  label,
  total,
  today,
  hue,
}: {
  label: string;
  total: number;
  today: number;
  hue: CardHue;
}) {
  const { t } = useTranslation();
  return (
    <DashCard hue={hue}>
      <CardFigure
        tone="primary"
        value={total.toLocaleString()}
        label={label}
        sub={`${t("siteInfo.summary.prevDay")} +${today.toLocaleString()}`}
      />
    </DashCard>
  );
}

export function SkeletonCard({ className = "" }: { className?: string }) {
  return (
    <DashCard padding="md" gap={3} pulse className={className}>
      <Swatch paint="track" shape="bar" h={4} w={24} />
      <Swatch paint="track" shape="bar" h={8} w={32} />
    </DashCard>
  );
}
