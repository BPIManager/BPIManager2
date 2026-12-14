import { useState, type RefObject } from "react";
import { toast } from "sonner";
import type { SpotAnchor } from "@/components/partials/common/Charts/ChartView";
import SongNoteCard from "@/components/partials/common/Songs/SongNoteCard";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
} from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";
import type { SongNote } from "@/hooks/songs/useSongNotes";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import { formatSpot } from "@/utils/songs/chartElements";
import Text from "@/components/ui/complex/typography/text";
import { Stack } from "@/components/ui/complex/layout/layout";

export interface ChartComments {
  notes: SongNote[];
  isLoggedIn: boolean;
  onCreate: (body: string, spot: SongNoteSpot) => Promise<void>;
  onToggleUpvote: (note: SongNote) => void;
}

interface SpotCommentsProps {
  spot: SongNoteSpot | null;
  anchor: RefObject<SpotAnchor>;
  comments: ChartComments;
  onClose: () => void;
}

/** 譜面の 1 か所に付いたコメントと、その入力欄の吹き出し */
function SpotComments({ spot, anchor, comments, onClose }: SpotCommentsProps) {
  return (
    <Popover open={spot !== null} onOpenChange={(open) => !open && onClose()}>
      <PopoverAnchor virtualRef={anchor} />
      {/* 押しただけで画面のキーボードが出ないよう、入力欄へはフォーカスを移さない */}
      <PopoverContent
        collisionPadding={8}
        className="w-80 max-w-[calc(100vw-1rem)]"
        onOpenAutoFocus={(ev) => ev.preventDefault()}
      >
        {spot && (
          <SpotBody
            key={`${spot.measure}-${spot.pos}`}
            spot={spot}
            comments={comments}
            onClose={onClose}
          />
        )}
      </PopoverContent>
    </Popover>
  );
}

function SpotBody({
  spot,
  comments: { notes, isLoggedIn, onCreate, onToggleUpvote },
  onClose,
}: {
  spot: SongNoteSpot;
  comments: ChartComments;
  onClose: () => void;
}) {
  const [body, setBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const here = notes.filter(
    (n) => n.measure === spot.measure && n.pos === spot.pos,
  );

  const submit = async () => {
    setSubmitting(true);
    try {
      await onCreate(body.trim(), spot);
      onClose();
    } catch {
      toast.error("コメントを投稿できませんでした");
      setSubmitting(false);
    }
  };

  return (
    <>
      <Text as="p" variant="strong-small">
        {formatSpot(spot)}
      </Text>
      {here.length > 0 && (
        <Stack maxHeight="60" overscroll="contain" gap="md" scrollable>
          {here.map((n) => (
            <SongNoteCard
              key={n.id}
              note={n}
              isLoggedIn={isLoggedIn}
              onToggleUpvote={() => onToggleUpvote(n)}
            />
          ))}
        </Stack>
      )}
      {isLoggedIn ? (
        <Stack gap="md">
          <Textarea
            value={body}
            onChange={(ev) => setBody(ev.target.value)}
            placeholder="ここにコメントを書く"
            aria-label={`${formatSpot(spot)}へのコメント`}
            maxLength={2000}
            rows={2}
            className="resize-none border-bpim-border bg-bpim-bg text-sm text-bpim-text"
          />
          <Button
            size="sm"
            disabled={!body.trim() || submitting}
            onClick={submit}
            self="end"
          >
            投稿する
          </Button>
        </Stack>
      ) : (
        <Text as="p" variant="supporting">
          コメントを書くにはログインが必要です
        </Text>
      )}
    </>
  );
}

export default SpotComments;
