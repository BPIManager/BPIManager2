import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface PaginationProps {
  labels: { navigation: string; previous: string; next: string; first: string; pageSize: string };
  page: number;
  onPageChange: (page: number) => void;
  availability: { totalPages: number } | { hasNext: boolean };
  rows?: {
    selected: number | null;
    options: readonly { value: number | null; label: string }[];
    onChange: (size: number | null) => void;
  };
}

function pageWindow(page: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, null, total];
  if (page >= total - 3) return [1, null, total - 4, total - 3, total - 2, total - 1, total];
  return [1, null, page - 1, page, page + 1, null, total];
}

const PAGE_BUTTON = "h-8 w-8 min-w-0 shrink active:not-aria-[haspopup]:translate-y-0";

export default function Pagination({ labels, page, onPageChange, availability, rows }: PaginationProps) {
  const totalPages = "totalPages" in availability ? availability.totalPages : undefined;
  const hasNext = "hasNext" in availability ? availability.hasNext : page < availability.totalPages;
  const pages = totalPages !== undefined && totalPages > 1 ? pageWindow(page, totalPages) : [];

  if (totalPages !== undefined && totalPages <= 1 && !rows) return null;

  return (
    <nav aria-label={labels.navigation} className="flex w-full flex-wrap items-center justify-center gap-2 py-4">
      {rows && (
        <label>
          <span className="sr-only">{labels.pageSize}</span>
          <select
            value={rows.selected ?? "all"}
            onChange={(event) => rows.onChange(event.target.value === "all" ? null : Number(event.target.value))}
            className="h-8 w-14 rounded-md border border-bpim-border bg-bpim-bg px-2 font-mono text-xs text-bpim-text focus-visible:outline-2 focus-visible:outline-bpim-primary"
          >
            {rows.options.map(({ value, label }) => <option key={value ?? "all"} value={value ?? "all"}>{label}</option>)}
          </select>
        </label>
      )}
      {(totalPages === undefined || totalPages > 1) && (
        <div className="flex min-w-0 max-w-full items-center gap-1 sm:gap-2">
          <Button type="button" size="icon" variant="ghost" className={PAGE_BUTTON} disabled={page <= 1} aria-label={labels.previous} onClick={() => onPageChange(page - 1)}>
            <ChevronLeft aria-hidden className="size-4" />
          </Button>
          {pages.length > 0 ? pages.map((number, index) => (
            number === null ? (
              <span key={index === 1 ? "before" : "after"} aria-hidden className="grid h-8 w-8 min-w-0 place-items-center text-bpim-muted">
                <MoreHorizontal className="size-4" />
              </span>
            ) : (
              <Button
                key={number}
                type="button"
                size="icon"
                variant={number === page ? "secondary" : "ghost"}
                aria-current={number === page ? "page" : undefined}
                className={`${PAGE_BUTTON} font-mono text-xs tabular-nums text-bpim-muted aria-[current=page]:bg-bpim-primary/20 aria-[current=page]:font-bold aria-[current=page]:text-bpim-primary`}
                onClick={() => onPageChange(number)}
              >
                {number}
              </Button>
            )
          )) : (
            <>
              {page > 1 && <Button type="button" variant="ghost" size="sm" className="active:not-aria-[haspopup]:translate-y-0" aria-label={labels.first} onClick={() => onPageChange(1)}>1</Button>}
              <span aria-current="page" className="px-2 font-mono text-xs font-bold tabular-nums">{page}</span>
            </>
          )}
          <Button type="button" size="icon" variant="ghost" className={PAGE_BUTTON} disabled={!hasNext} aria-label={labels.next} onClick={() => onPageChange(page + 1)}>
            <ChevronRight aria-hidden className="size-4" />
          </Button>
        </div>
      )}
    </nav>
  );
}
