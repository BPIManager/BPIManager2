import { useState } from "react";
import { ThumbsUp, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { SongNote } from "@/hooks/songs/useSongNotes";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import { useFormatSpot } from "@/hooks/songs/useFormatSpot";
import { formatDate } from "@/utils/common/formatDate";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import { Badge } from "@/components/ui/badge";

interface SongNoteCardProps {
  note: SongNote;
  isLoggedIn: boolean;
  /** 編集と削除。渡さなければ読むだけ */
  edit?: { onSave: (newBody: string) => Promise<void>; onDelete: () => void };
  onToggleUpvote: () => void;
  /** 譜面の上の位置を押したとき */
  onSpot?: (spot: SongNoteSpot) => void;
}

/** 攻略メモ・譜面のコメントの 1 件 */
function SongNoteCard({
  note,
  isLoggedIn,
  edit,
  onToggleUpvote,
  onSpot,
}: SongNoteCardProps) {
  const formatSpot = useFormatSpot();
  const [isEditing, setIsEditing] = useState(false);
  const [editBody, setEditBody] = useState(note.body);

  const startEdit = () => {
    setEditBody(note.body);
    setIsEditing(true);
  };

  const handleSave = async () => {
    if (!edit || !editBody.trim()) return;
    await edit.onSave(editBody.trim());
    setIsEditing(false);
  };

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
      <DashCard padding="sm">
        {spot && onSpot && (
          <Box asChild self="start">
            <Badge asChild variant="info">
              <button type="button" onClick={() => onSpot(spot)}>
                {formatSpot(spot)}
              </button>
            </Badge>
          </Box>
        )}
        {isEditing ? (
          <>
            <Box asChild resize="none" textStyle="lead" tone="default">
              <Textarea
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                rows={4}
                maxLength={2000}
              />
            </Box>
            <Flex align="center" justify="between">
              <Text textStyle="caption" tone="muted">
                {editBody.length}/2000
              </Text>
              <Flex gap={2}>
                <Box asChild h={6} textStyle="body" tone="muted">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsEditing(false)}
                  >
                    キャンセル
                  </Button>
                </Box>
                <Box asChild h={6} textStyle="bodyStrong" tone="inverse">
                  <Button
                    shape="pill"
                    size="sm"
                    disabled={!editBody.trim()}
                    onClick={handleSave}
                  >
                    保存
                  </Button>
                </Box>
              </Flex>
            </Flex>
          </>
        ) : (
          <Text
            as="p"
            textStyle="lead"
            tone="default"
            whitespace="pre-wrap"
            overflowWrap="break-word"
          >
            {note.body}
          </Text>
        )}

        <Flex align="center" justify="between" gap={2} padT="xs" rule="top">
          <Flex align="center" gap={2}>
            <Surface
              as="span"
              variant="tint"
              padding="sm"
              shape="pill"
              textStyle="label"
              numeric
              tone="muted"
            >
              {bpiLabel}
            </Surface>
            <Text textStyle="caption" tone="subtle">
              {formatDate(note.updatedAt)}
            </Text>
          </Flex>

          <Flex align="center" gap={1}>
            <Button
              onClick={isLoggedIn ? onToggleUpvote : undefined}
              disabled={!isLoggedIn}
              variant={note.upvoted ? "soft" : "ghost"}
              size="xs"
              shape="pill"
            >
              <ThumbsUp aria-hidden />
              <span>{note.upvoteCount}</span>
            </Button>

            {edit && note.editable && !isEditing && (
              <>
                <Surface
                  variant="ghost"
                  padding="xs"
                  interactive
                  hoverTone="default"
                  as="button"
                  onClick={startEdit}
                  tone="muted"
                >
                  <Box as={Pencil} h={3} w={3} />
                </Surface>
                <Surface
                  variant="ghost"
                  padding="xs"
                  interactive
                  hoverTone="danger"
                  as="button"
                  onClick={edit.onDelete}
                  tone="muted"
                >
                  <Box as={Trash2} h={3} w={3} />
                </Surface>
              </>
            )}
          </Flex>
        </Flex>
      </DashCard>
    </Flex>
  );
}

export default SongNoteCard;
