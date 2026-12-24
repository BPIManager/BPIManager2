import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import { ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useRecentNotes } from "@/hooks/songs/useRecentNotes";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import { formatDate } from "@/utils/common/formatDate";
import { useFormatSpot } from "@/hooks/songs/useFormatSpot";
import InfiniteScrollContainer from "@/components/partials/common/ListControls/InfiniteScroll/ui";
import { Skeleton } from "@/components/ui/skeleton";
import type { RecentNote } from "@/hooks/songs/useRecentNotes";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import { FilterSelect } from "@/components/partials/common/ListControls/FilterControls";

function RecentNoteCard({ note }: { note: RecentNote }) {
  const formatSpot = useFormatSpot();
  const spot =
    note.measure !== null && note.pos !== null
      ? { measure: note.measure, pos: note.pos }
      : null;
  const bpiLabel =
    note.authorTotalBpi !== null
      ? `BPI ${note.authorTotalBpi.toFixed(2)}`
      : "BPI ---";

  return (
    <Flex asChild direction="col" gap={2}>
      <DashCard padding="md">
        <TextLink
          asChild
          variant="fade"
          tone="default"
          align="center"
          gap={2}
          wrap="wrap"
        >
          <Link
            href={{
              pathname: `/songs/${note.songId}/chart`,
              query: spot ? { measure: spot.measure } : {},
            }}
          >
            <DifficultyChip difficulty={note.difficulty} shape="level">
              {note.difficultyLevel}
            </DifficultyChip>
            <Text textStyle="heading" tone="default" truncate>
              {note.songTitle}
            </Text>
            {spot && (
              <Surface
                as="span"
                variant="accent"
                padding="xs"
                textStyle="bodyStrong"
                tone="info"
              >
                {formatSpot(spot)}
              </Surface>
            )}
          </Link>
        </TextLink>

        <Text
          as="p"
          textStyle="lead"
          tone="default"
          whitespace="pre-wrap"
          overflowWrap="break-word"
          lineClamp={3}
        >
          {note.body}
        </Text>

        <Flex align="center" justify="between" gap={2}>
          <Flex align="center" gap={2}>
            <Text textStyle="bodyStrong" numeric tone="muted">
              {bpiLabel}
            </Text>
            <Text textStyle="caption" tone="subtle">
              {formatDate(note.createdAt)}
            </Text>
          </Flex>
          <Flex
            as="span"
            align="center"
            gap={1}
            textStyle="bodyStrong"
            tone="muted"
          >
            <Box as={ThumbsUp} h={3} w={3} />
            {note.upvoteCount}
          </Flex>
        </Flex>
      </DashCard>
    </Flex>
  );
}

function LoadingSkeleton() {
  return (
    <Flex direction="col" gap={2}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Box asChild key={i} h={27.5} w="full">
          <Skeleton shape="card" />
        </Box>
      ))}
    </Flex>
  );
}

function RecentNotesList() {
  const {
    notes,
    isLoading,
    isLoadingMore,
    isReachingEnd,
    isError,
    setSize,
    sort,
    setSort,
  } = useRecentNotes();

  return (
    <Flex direction="col" gap={3}>
      <Flex align="center" justify="between" gap={2}>
        <Text
          as="h2"
          minW={0}
          textStyle="heading"
          tone="default"
          whitespace="nowrap"
        >
          最新の攻略メモ
        </Text>
        <Box w={40}>
          <FilterSelect
            label="並び替え"
            value={sort}
            onValueChange={(v) => setSort(v as typeof sort)}
            options={[
              { value: "latest", label: "最新順" },
              { value: "upvotes", label: "GOODが多い順" },
            ]}
          />
        </Box>
      </Flex>
      {isLoading ? (
        <LoadingSkeleton />
      ) : (
        <InfiniteScrollContainer
          spaced
          items={notes}
          renderItem={(note) => <RecentNoteCard key={note.id} note={note} />}
          isLoadingMore={isLoadingMore}
          isReachingEnd={isReachingEnd}
          isError={isError}
          setSize={setSize}
          maxH="calc(100vh - 220px)"
          emptyMessage="まだ攻略メモがありません"
        />
      )}
    </Flex>
  );
}

export default RecentNotesList;
