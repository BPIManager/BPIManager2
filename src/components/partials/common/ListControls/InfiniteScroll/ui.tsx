import { useCallback, ReactNode } from "react";
import { useInfiniteScroll } from "@/hooks/common/useInfiniteScroll";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import FetchErrorState, {
  type FetchError,
} from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";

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
  /** 項目の間を空ける */
  spaced?: boolean;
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
  spaced = false,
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
    return (
      <Box asChild minH={64}>
        <FetchErrorState error={isError} />
      </Box>
    );
  }

  return (
    <Flex
      direction="col"
      overflowY="auto"
      className={className}
      style={{ maxHeight: maxH }}
    >
      {header && (
        <Surface variant="tint" position="sticky" top={0} z={10}>
          {header}
        </Surface>
      )}

      <Flex direction="col" gap={spaced ? 2 : 0}>
        {items.map((item, i) => renderItem(item, i))}
      </Flex>

      <Flex
        ref={observerTarget}
        minH={10}
        align="center"
        justify="center"
        padY="lg"
      >
        {isLoadingMore && (
          <Box asChild tone="default">
            <LoadingSpinner size="md" />
          </Box>
        )}
        {!isLoadingMore && isReachingEnd && items.length > 0 && (
          <Text textStyle="label" tone="subtle">
            {t("common.allDataLoaded")}
          </Text>
        )}
      </Flex>

      {!isLoadingMore && items.length === 0 && (
        <Flex
          direction="col"
          align="center"
          justify="center"
          padY="2xl"
          textAlign="center"
        >
          <Text as="p" textStyle="lead" tone="muted">
            {emptyMessage ?? t("common.noData")}
          </Text>
        </Flex>
      )}
    </Flex>
  );
}

export default InfiniteScrollContainer;
