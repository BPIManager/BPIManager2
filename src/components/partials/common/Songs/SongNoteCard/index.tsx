import { useState } from "react";
import { ThumbsUp, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { SongNote } from "@/hooks/songs/useSongNotes";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import { formatSpot } from "@/utils/songs/chartElements";
import { formatDate } from "@/utils/common/formatDate";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Stack gap="md" radius="card" border="default" surface="base" padding="lg">
      {spot && onSpot && (
        <Button
          variant="unstyled"
          radius="control"
          type="button"
          onClick={() => onSpot(spot)}
          self="start"
          background="info-muted"
          textSize="xs"
          foreground="info"
          transition="colors"
          hoverBackground="info-muted"
          paddingX="md"
          paddingY="micro"
          focusOutline="primary"
          weight="bold"
        >
          {formatSpot(spot)}
        </Button>
      )}
      {isEditing ? (
        <>
          <Textarea
            value={editBody}
            onChange={(e) => setEditBody(e.target.value)}
            rows={4}
            maxLength={2000}
            className="resize-none bg-bpim-bg border-bpim-border text-bpim-text text-sm focus-visible:ring-bpim-primary"
          />
          <Inline gap="none" align="center" justify="between">
            <Text variant="caption">{editBody.length}/2000</Text>
            <Inline gap="md" align="stretch">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsEditing(false)}
                foreground="muted"
                height="6"
              >
                キャンセル
              </Button>
              <Button
                size="sm"
                disabled={!editBody.trim()}
                onClick={handleSave}
                variant="primary"
              >
                保存
              </Button>
            </Inline>
          </Inline>
        </>
      ) : (
        <Text as="p" variant="body" wrap="words">
          {note.body}
        </Text>
      )}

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
            variant="muted-strong-small"
            family="mono"
          >
            {bpiLabel}
          </Text>
          <Text as="span" variant="body" color="muted-dim">
            {formatDate(note.updatedAt)}
          </Text>
        </Inline>

        <Inline gap="xs" align="center">
          <Button
            variant="unstyled"
            onClick={isLoggedIn ? onToggleUpvote : undefined}
            disabled={!isLoggedIn}
            display={"flex"}
            align={"center"}
            gap={"xs"}
            radius={"full"}
            paddingX={"md"}
            paddingY={"micro"}
            textSize={"11px"}
            textWeight={"bold"}
            transition={"colors"}
            background={note.upvoted ? "primary-muted" : undefined}
            foreground={
              !note.upvoted ? "muted" : note.upvoted ? "primary" : undefined
            }
            hoverForeground={!note.upvoted ? "text" : undefined}
            disabledOpacity={!note.upvoted ? 40 : undefined}
          >
            <ThumbsUp className="h-3 w-3" />
            <span>{note.upvoteCount}</span>
          </Button>

          {edit && note.editable && !isEditing && (
            <>
              <Button
                variant="unstyled"
                onClick={startEdit}
                foreground="muted"
                hoverForeground="text"
                transition="colors"
                padding="xs"
              >
                <Pencil className="h-3 w-3" />
              </Button>
              <Button
                variant="unstyled"
                onClick={edit.onDelete}
                foreground="muted"
                hoverForeground="red-400"
                transition="colors"
                padding="xs"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            </>
          )}
        </Inline>
      </Inline>
    </Stack>
  );
}

export default SongNoteCard;
