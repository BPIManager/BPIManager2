import Pagination from "@/components/ui/complex/navigation/pagination";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function UserPagination({ p, hasMore, onPageChange }: { p: number; hasMore: boolean; onPageChange: (page: number) => void }) {
  const { t } = useTranslation();
  return <Pagination labels={{ navigation: t("common.pagination.navigation"), previous: t("common.pagination.prev"), next: t("common.pagination.next"), first: t("common.pagination.first"), pageSize: t("common.pagination.pageSize") }} page={p} onPageChange={onPageChange} availability={{ hasNext: hasMore }} />;
}
