import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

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
  const effectivePageSize = pageSize ?? count;
  if (count <= effectivePageSize && !onPageSizeChange) return null;

  const totalPages = pageSize === null ? 1 : Math.ceil(count / pageSize);
  const pageList = buildPageList(page, totalPages);

  return (
    <Flex
      w="full"
      align="center"
      justify="center"
      transition="all"
      position={isSticky ? "sticky" : undefined}
      bottom={isSticky ? 0 : undefined}
      z={isSticky ? 30 : undefined}
      h={isSticky ? 14 : undefined}
      borderT={isSticky ? true : undefined}
      borderColor={isSticky ? "bpim-border" : undefined}
      bg={isSticky ? "bpim-bg/80" : undefined}
      backdropBlur={isSticky ? "xl" : undefined}
      py={isSticky ? undefined : 4}
    >
      <Flex align="center" gap={2}>
        {onPageSizeChange && (
          <Box
            asChild
            h={8}
            rounded="md"
            border
            borderColor="bpim-border"
            bg="bpim-bg"
            px={2}
            fontFamily="mono"
            fontSize="xs"
            color="bpim-text"
            _focus={{ outline: "none" }}
          >
            <select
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
            </select>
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
                aria-label="前のページ"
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
                  color="bpim-muted"
                >
                  <Box as={MoreHorizontal} h={4} w={4} />
                </Flex>
              ) : (
                <Box
                  asChild
                  key={p}
                  h={8}
                  w={8}
                  fontFamily="mono"
                  fontSize="xs"
                  bg={p === page ? "bpim-primary/20" : undefined}
                  color={p === page ? "bpim-primary" : "bpim-muted"}
                  fontWeight={p === page ? "bold" : undefined}
                  _hover={{ color: p === page ? undefined : "bpim-text" }}
                >
                  <Button
                    variant={p === page ? "secondary" : "ghost"}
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
                aria-label="次のページ"
              >
                <Box as={ChevronRight} h={4} w={4} />
              </Button>
            </Box>
          </>
        )}
      </Flex>
    </Flex>
  );
};

export default CustomPagination;
