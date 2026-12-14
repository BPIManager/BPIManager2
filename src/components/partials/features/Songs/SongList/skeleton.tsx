import ListSkeleton from "@/components/ui/complex/status/list-skeleton";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function SongListSkeleton() {
  const { t } = useTranslation();
  return <ListSkeleton label={t("common.loading")} rows={8} />;
}
