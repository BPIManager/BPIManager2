import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";
import SelectControl from "@/components/ui/complex/filter/select-control";
import { cn } from "@/lib/utils";

export interface PaginationProps {
  labels: {
    navigation: string;
    previous: string;
    next: string;
    first: string;
    pageSize: string;
  };
  page: number;
  onPageChange: (page: number) => void;
  availability: { totalPages: number } | { hasNext: boolean };
  variant?: "numbered" | "compact";
  disabled?: boolean;
  className?: string;
  rows?: {
    selected: number | null;
    options: readonly { value: number | null; label: string }[];
    onChange: (size: number | null) => void;
  };
}

function pageWindow(page: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, index) => index + 1);
  if (page <= 4) return [1, 2, 3, 4, 5, null, total];
  if (page >= total - 3)
    return [1, null, total - 4, total - 3, total - 2, total - 1, total];
  return [1, null, page - 1, page, page + 1, null, total];
}

export default function Pagination({
  labels,
  page,
  onPageChange,
  availability,
  rows,
  variant = "numbered",
  disabled = false,
  className,
}: PaginationProps) {
  const compact = variant === "compact";
  const totalPages =
    "totalPages" in availability ? availability.totalPages : undefined;
  const hasNext =
    "hasNext" in availability
      ? availability.hasNext
      : page < availability.totalPages;
  const pages =
    !compact && totalPages !== undefined && totalPages > 1
      ? pageWindow(page, totalPages)
      : [];

  const showControls = compact || totalPages === undefined || totalPages > 1;
  if (!showControls && !rows) return null;

  return (
    <nav
      aria-label={labels.navigation}
      className={cn("flex w-full flex-wrap items-center justify-center gap-2 py-4", className)}
    >
      {rows && (
        <SelectControl
          label={labels.pageSize}
          value={String(rows.selected ?? "all")}
          onValueChange={(value) => rows.onChange(value === "all" ? null : Number(value))}
          options={rows.options.map(({ value, label }) => ({ value: String(value ?? "all"), label }))}
          tone="background"
          className="text-xs tabular-nums"
          disabled={disabled}
        />
      )}
      {showControls && (
        <Inline maxWidth="full" gap="xs" align="center" minWidth="0" smGap="md">
          <Button
            type="button"
            size="icon"
            variant="ghost"
            minWidth="0"
            shrink
            activeOffset="none"
            disabled={disabled || page <= 1}
            aria-label={labels.previous}
            onClick={() => onPageChange(page - 1)}
          >
            <ChevronLeft aria-hidden className="size-4" />
          </Button>
          {pages.length > 0 ? (
            pages.map((number, index) =>
              number === null ? (
                <Text
                  key={index === 1 ? "before" : "after"}
                  aria-hidden
                  width="8"
                  className="grid h-8 place-items-center"
                  variant="inherit"
                  color="muted"
                  minWidth="0"
                >
                  <MoreHorizontal className="size-4" />
                </Text>
              ) : (
                <Button
                  key={number}
                  type="button"
                  size="icon"
                  variant={number === page ? "secondary" : "ghost"}
                  aria-current={number === page ? "page" : undefined}
                  disabled={disabled}
                  minWidth="0"
                  shrink
                  activeOffset="none"
                  textSize="xs"
                  textFamily="mono"
                  tabularNumbers
                  foreground={number === page ? "primary" : "muted"}
                  background={number === page ? "primary-muted" : undefined}
                  textWeight={number === page ? "bold" : undefined}
                  onClick={() => onPageChange(number)}
                >
                  {number}
                </Button>
              ),
            )
          ) : (
            <>
              {!compact && page > 1 && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  activeOffset="none"
                  aria-label={labels.first}
                  disabled={disabled}
                  onClick={() => onPageChange(1)}
                >
                  1
                </Button>
              )}
              <Text
                aria-current="page"
                paddingX="md"
                variant="inherit"
                size="xs"
                weight="bold"
                family="mono"
                tabular
              >
                {compact && totalPages !== undefined ? `${page} / ${totalPages}` : page}
              </Text>
            </>
          )}
          <Button
            type="button"
            size="icon"
            variant="ghost"
            minWidth="0"
            shrink
            activeOffset="none"
            disabled={disabled || !hasNext}
            aria-label={labels.next}
            onClick={() => onPageChange(page + 1)}
          >
            <ChevronRight aria-hidden className="size-4" />
          </Button>
        </Inline>
      )}
    </nav>
  );
}
