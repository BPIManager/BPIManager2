import MetricCard from "@/components/ui/complex/card/metric-card";

export default function StatCard({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return <MetricCard metrics={[{ label, value, valueClassName: accent }]} />;
}
