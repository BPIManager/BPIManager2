import { Clock, ThumbsUp } from "lucide-react";
import Link from "next/link";
import { useRecentNotes } from "@/hooks/songs/useRecentNotes";
import DifficultyBadge from "@/components/partials/common/Songs/DifficultyBadge";
import SortButton from "@/components/partials/common/Songs/SortButton";
import { formatDate } from "@/utils/common/formatDate";
import { formatSpot } from "@/utils/songs/chartElements";
import InfiniteScrollContainer from "@/components/partials/common/ListControls/InfiniteScroll/ui";
import { Skeleton } from "@/components/ui/skeleton";
import type { RecentNote } from "@/hooks/songs/useRecentNotes";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Stack
      gap="md"
      radius="card"
      border="default"
      surface="base"
      padding="lg"
      marginBottom="md"
    >
      <Link
        href={{
          pathname: `/songs/${note.songId}/chart`,
          query: spot ? { measure: spot.measure } : {},
        }}
        className="flex items-center gap-2 flex-wrap hover:opacity-80 transition-opacity"
      >
        <DifficultyBadge
          difficulty={note.difficulty}
          level={note.difficultyLevel}
        />
        <Text variant="strong" truncate>
          {note.songTitle}
        </Text>
        {spot && (
          <Text
            paddingX="md"
            paddingY="micro"
            className="rounded-md bg-bpim-info/20"
            variant="inherit"
            size="xs"
            weight="bold"
            color="info"
          >
            {formatSpot(spot)}
          </Text>
        )}
      </Link>

      <Text lineClamp={3} as="p" variant="body" wrap="words">
        {note.body}
      </Text>

      <Inline
        borderSide="top"
        paddingTop="xs"
        borderColor="muted"
        gap="md"
        align="center"
        justify="between"
      >
        <Inline gap="md" align="center">
          <Text
            paddingX="md"
            paddingY="micro"
            className="rounded-full bg-bpim-overlay"
            variant="inherit"
            size="10px"
            weight="bold"
            color="muted"
            family="mono"
          >
            {bpiLabel}
          </Text>
          <Text as="span" variant="inherit" size="10px" color="muted-dim">
            {formatDate(note.createdAt)}
          </Text>
        </Inline>
        <Inline asChild align="center" gap="xs">
          <Text variant="inherit" size="11px" weight="bold" color="muted">
            <ThumbsUp className="h-3 w-3" />
            {note.upvoteCount}
          </Text>
        </Inline>
      </Inline>
    </Stack>
  );
}

function LoadingSkeleton() {
  return (
    <Stack gap="md" padding="xs">
      {Array.from({ length: 5 }).map((_, i) => (
        <Skeleton key={i} className="h-27.5 w-full rounded-xl" />
      ))}
    </Stack>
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
    <Stack borderSide="bottom" gap="md" padding="lg" border="default">
      <Text as="h2" variant="strong">
        最新の攻略メモ
      </Text>
      <Inline gap="md" align="center">
        <Text variant="eyebrow">並び替え</Text>
        <SortButton
          active={sort === "latest"}
          icon={<Clock className="h-3 w-3" />}
          label="最新順"
          onClick={() => setSort("latest")}
        />
        <SortButton
          active={sort === "upvotes"}
          icon={<ThumbsUp className="h-3 w-3" />}
          label="GOODが多い順"
          onClick={() => setSort("upvotes")}
        />
      </Inline>
    </Stack>
  );

  return (
    <div className="rounded-xl border border-bpim-border bg-bpim-surface overflow-hidden">
      {isLoading ? (
        <>
          <Stack borderSide="bottom" gap="md" padding="lg" border="default">
            <Text as="h2" variant="strong">
              最新の攻略メモ
            </Text>
          </Stack>
          <LoadingSkeleton />
        </>
      ) : (
        <InfiniteScrollContainer
          items={notes}
          renderItem={(note) => <RecentNoteCard key={note.id} note={note} />}
          isLoadingMore={isLoadingMore}
          isReachingEnd={isReachingEnd}
          isError={isError}
          setSize={setSize}
          maxH="calc(100vh - 220px)"
          emptyMessage="まだ攻略メモがありません"
          header={header}
          className="p-2"
        />
      )}
    </div>
  );
}

export default RecentNotesList;
