import { LocalizedPagination } from "@/components/partials/common/ListControls/Pagination/ui";

export default function UserPagination({ p, hasMore, onPageChange }: { p: number; hasMore: boolean; onPageChange: (page: number) => void }) {
  return <LocalizedPagination page={p} onPageChange={onPageChange} availability={{ hasNext: hasMore }} />;
}
