import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import StickyActionBar from "@/components/ui/complex/layout/sticky-action-bar/sticky-action-bar";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import NativeSelect from "@/components/ui/complex/form/native-select/native-select";

const PAGE_SIZE_OPTIONS: (number | null)[] = [10, 20, 50, 100, null];
const PAGE_SIZE_LABEL = (size: number | null) =>
  size === null ? "ALL" : `${size}`;

interface CustomPaginationProps {
  count: number;
  pageSize: number | null;
  page: number;
  onPageChange: (page: number) => void;
  isSticky?: boolean;
  onPageSizeChange?: (size: number | null) => void;
}

function buildPageList(current: number, total: number): (number | "...")[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);

  const pages: (number | "...")[] = [];

  const addRange = (start: number, end: number) => {
    for (let i = start; i <= end; i++) pages.push(i);
  };

  pages.push(1);

  if (current <= 4) {
    addRange(2, Math.min(5, total - 1));
    if (total > 6) pages.push("...");
  } else if (current >= total - 3) {
    pages.push("...");
    addRange(Math.max(total - 4, 2), total - 1);
  } else {
    pages.push("...");
    addRange(current - 1, current + 1);
    pages.push("...");
  }

  pages.push(total);
  return pages;
}

const CustomPagination = ({
  count,
  pageSize,
  page,
  onPageChange,
  isSticky = true,
  onPageSizeChange,
}: CustomPaginationProps) => {
  const { t } = useTranslation();
  const effectivePageSize = pageSize ?? count;
  if (count <= effectivePageSize && !onPageSizeChange) return null;

  const totalPages = pageSize === null ? 1 : Math.ceil(count / pageSize);
  const pageList = buildPageList(page, totalPages);

  const bar = (
    <Flex
      w="full"
      align="center"
      justify="center"
      padY={isSticky ? undefined : "lg"}
    >
      <Flex align="center" gap={{ base: 0.5, sm: 2 }}>
        {onPageSizeChange && (
          <Box asChild numeric tone="default">
            <NativeSelect
              value={pageSize === null ? "null" : String(pageSize)}
              onChange={(e) =>
                onPageSizeChange(
                  e.target.value === "null" ? null : Number(e.target.value),
                )
              }
            >
              {PAGE_SIZE_OPTIONS.map((opt) => (
                <option
                  key={String(opt)}
                  value={opt === null ? "null" : String(opt)}
                >
                  {PAGE_SIZE_LABEL(opt)}
                </option>
              ))}
            </NativeSelect>
          </Box>
        )}

        {totalPages > 1 && (
          <>
            <Box asChild h={8} w={8}>
              <Button
                variant="ghost"
                size="icon"
                disabled={page <= 1}
                onClick={() => onPageChange(page - 1)}
                aria-label={t("pagination.prev")}
              >
                <Box as={ChevronLeft} h={4} w={4} />
              </Button>
            </Box>

            {pageList.map((p, idx) =>
              p === "..." ? (
                <Flex
                  as="span"
                  key={`ellipsis-${idx}`}
                  h={8}
                  w={8}
                  align="center"
                  justify="center"
                  tone="muted"
                >
                  <Box as={MoreHorizontal} h={4} w={4} />
                </Flex>
              ) : (
                <Box
                  asChild
                  key={p}
                  h={8}
                  w={8}
                  numeric
                  tone={p === page ? undefined : "muted"}
                >
                  <Button
                    variant={p === page ? "soft" : "ghost"}
                    size="icon"
                    onClick={() => onPageChange(p as number)}
                    aria-current={p === page ? "page" : undefined}
                  >
                    {p}
                  </Button>
                </Box>
              ),
            )}

            <Box asChild h={8} w={8}>
              <Button
                variant="ghost"
                size="icon"
                disabled={page >= totalPages}
                onClick={() => onPageChange(page + 1)}
                aria-label={t("pagination.next")}
              >
                <Box as={ChevronRight} h={4} w={4} />
              </Button>
            </Box>
          </>
        )}
      </Flex>
    </Flex>
  );
  return isSticky ? (
    <StickyActionBar bleed={false}>{bar}</StickyActionBar>
  ) : (
    bar
  );
};

export default CustomPagination;
