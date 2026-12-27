import TileLoader from "@/components/ui/complex/media/tile-loader/tile-loader";
import { useTranslation } from "@/hooks/common/useTranslation";
import { cn } from "@/lib/utils";

/** カードやタブの中など、領域を読み込んでいる間の表示 */
export function SectionLoader({ className }: { className?: string }) {
  const { t } = useTranslation();
  return (
    <div className={cn("flex items-center justify-center", className)}>
      <TileLoader size="xl" tone="primary" label={t("common.loading")} />
    </div>
  );
}

/** ページ全体を読み込んでいる間の表示 */
export function PageLoader() {
  const { t } = useTranslation();
  return (
    <div className="flex h-[90vh] w-full items-center justify-center">
      <TileLoader size="xl" tone="primary" label={t("common.loading")} />
    </div>
  );
}
