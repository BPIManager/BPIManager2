import { Clock, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useRecentNotes } from "@/hooks/songs/useRecentNotes";
import DifficultyBadge from "@/components/ui/complex/iidx/difficulty-badge/difficulty-badge";
import SortButton from "@/components/partials/common/Songs/SortButton";
import { formatDate } from "@/utils/common/formatDate";
import { formatSpot } from "@/utils/songs/chartElements";
import InfiniteScrollContainer from "@/components/partials/common/ListControls/InfiniteScroll/ui";
import { Skeleton } from "@/components/ui/skeleton";
import type { RecentNote } from "@/hooks/songs/useRecentNotes";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

function RecentNoteCard({ note }: { note: RecentNote }) {
  const spot =
    note.measure !== null && note.pos !== null
      ? { measure: note.measure, pos: note.pos }
      : null;
  const bpiLabel =
    note.authorTotalBpi !== null
      ? `BPI ${note.authorTotalBpi.toFixed(2)}`
      : "BPI ---";

  return (
    <Flex asChild mb={2} p={3} direction="col" gap={2}>
      <DashCard>
        <Flex
          asChild
          align="center"
          gap={2}
          wrap="wrap"
          transition="opacity"
          _hover={{ opacity: 80 }}
        >
          <Link
            href={{
              pathname: `/songs/${note.songId}/chart`,
              query: spot ? { measure: spot.measure } : {},
            }}
          >
            <DifficultyBadge
              difficulty={note.difficulty}
              level={note.difficultyLevel}
            />
            <Text fontSize="sm" fontWeight="bold" color="bpim-text" truncate>
              {note.songTitle}
            </Text>
            {spot && (
              <Text
                rounded="md"
                bg="bpim-info/20"
                px={2}
                py={0.5}
                fontSize="xs"
                fontWeight="bold"
                color="bpim-info"
              >
                {formatSpot(spot)}
              </Text>
            )}
          </Link>
        </Flex>

        <Text
          as="p"
          fontSize="sm"
          color="bpim-text"
          whitespace="pre-wrap"
          overflowWrap="break-word"
          lineClamp={3}
        >
          {note.body}
        </Text>

        <Flex
          align="center"
          justify="between"
          gap={2}
          pt={1}
          borderT
          borderColor="bpim-border/50"
        >
          <Flex align="center" gap={2}>
            <Text
              rounded="full"
              bg="bpim-overlay"
              px={2}
              py={0.5}
              fontSize="2xs"
              fontFamily="mono"
              fontWeight="bold"
              color="bpim-muted"
            >
              {bpiLabel}
            </Text>
            <Text fontSize="2xs" color="bpim-muted/50">
              {formatDate(note.createdAt)}
            </Text>
          </Flex>
          <Flex
            as="span"
            align="center"
            gap={1}
            fontSize="xs"
            fontWeight="bold"
            color="bpim-muted"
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
    <Flex direction="col" gap={2} p={1}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Box asChild key={i} h={27.5} w="full" rounded="xl">
          <Skeleton />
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

  const header = (
    <Flex p={3} direction="col" gap={2} borderB borderColor="bpim-border">
      <Text as="h2" fontSize="sm" fontWeight="bold" color="bpim-text">
        最新の攻略メモ
      </Text>
      <Flex align="center" gap={2}>
        <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
          並び替え
        </Text>
        <SortButton
          active={sort === "latest"}
          icon={<Box as={Clock} h={3} w={3} />}
          label="最新順"
          onClick={() => setSort("latest")}
        />
        <SortButton
          active={sort === "upvotes"}
          icon={<Box as={ThumbsUp} h={3} w={3} />}
          label="GOODが多い順"
          onClick={() => setSort("upvotes")}
        />
      </Flex>
    </Flex>
  );

  return (
    <Box asChild overflow="hidden" p={0}>
      <DashCard>
        {isLoading ? (
          <>
            <Flex
              p={3}
              direction="col"
              gap={2}
              borderB
              borderColor="bpim-border"
            >
              <Text as="h2" fontSize="sm" fontWeight="bold" color="bpim-text">
                最新の攻略メモ
              </Text>
            </Flex>
            <LoadingSkeleton />
          </>
        ) : (
          <Box asChild p={2}>
            <InfiniteScrollContainer
              items={notes}
              renderItem={(note) => (
                <RecentNoteCard key={note.id} note={note} />
              )}
              isLoadingMore={isLoadingMore}
              isReachingEnd={isReachingEnd}
              isError={isError}
              setSize={setSize}
              maxH="calc(100vh - 220px)"
              emptyMessage="まだ攻略メモがありません"
              header={header}
            />
          </Box>
        )}
      </DashCard>
    </Box>
  );
}

export default RecentNotesList;
