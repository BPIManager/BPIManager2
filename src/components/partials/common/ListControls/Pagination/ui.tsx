import Pagination from "@/components/ui/complex/navigation/pagination";
import { useTranslation } from "@/hooks/common/useTranslation";
import { cn } from "@/lib/utils";

interface CustomPaginationProps {
  count: number;
  pageSize: number | null;
  page: number;
  onPageChange: (page: number) => void;
  isSticky?: boolean;
  onPageSizeChange?: (size: number | null) => void;
}

export default function CustomPagination({ count, pageSize, page, onPageChange, isSticky = true, onPageSizeChange }: CustomPaginationProps) {
  const { t } = useTranslation();
  const totalPages = pageSize === null ? 1 : Math.ceil(count / pageSize);
  if (totalPages <= 1 && !onPageSizeChange) return null;
  return (
    <div className={cn("flex w-full items-center justify-center transition-all", isSticky && "sticky bottom-0 z-30 min-h-14 border-t border-bpim-border bg-bpim-bg/80 backdrop-blur-xl")}>
      <Pagination
        labels={{ navigation: t("common.pagination.navigation"), previous: t("common.pagination.prev"), next: t("common.pagination.next"), first: t("common.pagination.first"), pageSize: t("common.pagination.pageSize") }}
        page={page} onPageChange={onPageChange} availability={{ totalPages }}
        rows={onPageSizeChange ? { selected: pageSize, onChange: onPageSizeChange, options: [10, 20, 50, 100, null].map((value) => ({ value, label: value === null ? "ALL" : String(value) })) } : undefined}
      />
    </div>
  );
}
