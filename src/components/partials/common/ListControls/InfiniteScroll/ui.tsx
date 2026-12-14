import { useCallback, ReactNode } from "react";
import { useInfiniteScroll } from "@/hooks/common/useInfiniteScroll";
import { cn } from "@/lib/utils";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import FetchErrorState, {
  type FetchError,
} from "@/components/partials/common/ErrorStates/FetchErrorState";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

interface InfiniteScrollContainerProps<T> {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  isLoadingMore: boolean;
  isReachingEnd: boolean;
  isError?: FetchError;
  setSize: (size: number | ((size: number) => number)) => void;
  maxH?: string;
  emptyMessage?: string;
  header?: React.ReactNode;
  className?: string;
}

function InfiniteScrollContainer<T>({
  items,
  renderItem,
  isLoadingMore,
  isReachingEnd,
  isError,
  setSize,
  maxH = "500px",
  emptyMessage,
  header,
  className,
}: InfiniteScrollContainerProps<T>) {
  const { t } = useTranslation();
  const handleIntersect = useCallback(() => {
    setSize((prev) => (typeof prev === "number" ? prev + 1 : 1));
  }, [setSize]);

  const observerTarget = useInfiniteScroll({
    onIntersect: handleIntersect,
    isLoading: isLoadingMore,
    isReachingEnd,
  });

  if (isError && items.length === 0) {
    return <FetchErrorState error={isError} className="min-h-64" />;
  }

  return (
    <div
      className={cn(
        "flex flex-col overflow-y-auto scrollbar-thin scrollbar-thumb-white/10 scrollbar-track-transparent",
        className,
      )}
      style={{ maxHeight: maxH }}
    >
      {header && (
        <div className="sticky top-0 z-10 bg-bpim-surface">{header}</div>
      )}

      <Stack gap="none">{items.map((item, i) => renderItem(item, i))}</Stack>

      <Inline
        ref={observerTarget}
        minHeight="10"
        gap="none"
        align="center"
        justify="center"
        paddingY="xl"
      >
        {isLoadingMore && (
          <LoadingSpinner size="md" className="text-bpim-text" />
        )}
        {!isLoadingMore && isReachingEnd && items.length > 0 && (
          <Text
            variant="inherit"
            size="10px"
            weight="bold"
            color="subtle"
            tracking="wider"
            transform="uppercase"
          >
            {t("common.allDataLoaded")}
          </Text>
        )}
      </Inline>

      {!isLoadingMore && items.length === 0 && (
        <Stack
          gap="none"
          align="center"
          justify="center"
          paddingY="5xl"
          textAlign="center"
        >
          <Text as="p" variant="muted">
            {emptyMessage ?? t("common.noData")}
          </Text>
        </Stack>
      )}
    </div>
  );
}

export default InfiniteScrollContainer;
