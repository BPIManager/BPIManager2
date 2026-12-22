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
import { useFormatSpot } from "@/hooks/songs/useFormatSpot";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
      <Box asChild w={80} maxW="[calc(100vw-1rem)]">
        <PopoverContent
          collisionPadding={8}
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
      </Box>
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
  const { t, tFormat } = useTranslation();
  const formatSpot = useFormatSpot();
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
      toast.error(t("songDetail.spot.postFailed"));
      setSubmitting(false);
    }
  };

  return (
    <>
      <Text as="p" textStyle="bodyStrong" tone="default">
        {formatSpot(spot)}
      </Text>
      {here.length > 0 && (
        <Flex
          maxH={60}
          direction="col"
          gap={2}
          overflowY="auto"
          overscroll="contain"
        >
          {here.map((n) => (
            <SongNoteCard
              key={n.id}
              note={n}
              isLoggedIn={isLoggedIn}
              onToggleUpvote={() => onToggleUpvote(n)}
            />
          ))}
        </Flex>
      )}
      {isLoggedIn ? (
        <Flex direction="col" gap={2}>
          <Box asChild resize="none" textStyle="lead" tone="default">
            <Textarea
              value={body}
              onChange={(ev) => setBody(ev.target.value)}
              placeholder={t("songDetail.spot.placeholder")}
              aria-label={tFormat("songDetail.spot.commentTo", {
                spot: formatSpot(spot),
              })}
              maxLength={2000}
              rows={2}
            />
          </Box>
          <Box asChild self="end">
            <Button
              size="sm"
              disabled={!body.trim() || submitting}
              onClick={submit}
            >
              {t("songDetail.spot.post")}
            </Button>
          </Box>
        </Flex>
      ) : (
        <Text as="p" textStyle="body" tone="muted">
          {t("songDetail.spot.loginToComment")}
        </Text>
      )}
    </>
  );
}

export default SpotComments;
