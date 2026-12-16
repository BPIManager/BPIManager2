import { useState } from "react";
import { ThumbsUp, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { SongNote } from "@/hooks/songs/useSongNotes";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import { formatSpot } from "@/utils/songs/chartElements";
import { formatDate } from "@/utils/common/formatDate";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex asChild p={3} direction="col" gap={2}>
      <DashCard>
        {spot && onSpot && (
          <Box
            as="button"
            type="button"
            onClick={() => onSpot(spot)}
            self="start"
            rounded="md"
            bg="bpim-info/20"
            px={2}
            py={0.5}
            fontSize="xs"
            fontWeight="bold"
            color="bpim-info"
            transition="colors"
            _hover={{ bg: "bpim-info/40" }}
            _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
          >
            {formatSpot(spot)}
          </Box>
        )}
        {isEditing ? (
          <>
            <Box
              asChild
              resize="none"
              bg="bpim-bg"
              borderColor="bpim-border"
              color="bpim-text"
              fontSize="sm"
              _focusVisible={{ ringColor: "bpim-primary" }}
            >
              <Textarea
                value={editBody}
                onChange={(e) => setEditBody(e.target.value)}
                rows={4}
                maxLength={2000}
              />
            </Box>
            <Flex align="center" justify="between">
              <Text fontSize="2xs" color="bpim-muted">
                {editBody.length}/2000
              </Text>
              <Flex gap={2}>
                <Box asChild h={6} fontSize="xs" color="bpim-muted">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setIsEditing(false)}
                  >
                    キャンセル
                  </Button>
                </Box>
                <Box
                  asChild
                  h={6}
                  rounded="full"
                  bg="bpim-primary"
                  color="bpim-bg"
                  fontWeight="bold"
                  fontSize="xs"
                  _hover={{ bg: "bpim-primary/80" }}
                >
                  <Button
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
            fontSize="sm"
            color="bpim-text"
            whitespace="pre-wrap"
            overflowWrap="break-word"
          >
            {note.body}
          </Text>
        )}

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
              {formatDate(note.updatedAt)}
            </Text>
          </Flex>

          <Flex align="center" gap={1}>
            <Flex
              as="button"
              onClick={isLoggedIn ? onToggleUpvote : undefined}
              disabled={!isLoggedIn}
              align="center"
              gap={1}
              rounded="full"
              px={2}
              py={0.5}
              fontSize="xs"
              fontWeight="bold"
              transition="colors"
              bg={note.upvoted ? "bpim-primary/20" : undefined}
              color={note.upvoted ? "bpim-primary" : "bpim-muted"}
              _hover={{ color: note.upvoted ? undefined : "bpim-text" }}
              _disabled={{ opacity: note.upvoted ? undefined : 40 }}
            >
              <Box as={ThumbsUp} h={3} w={3} />
              <span>{note.upvoteCount}</span>
            </Flex>

            {edit && note.editable && !isEditing && (
              <>
                <Box
                  as="button"
                  onClick={startEdit}
                  rounded
                  p={1}
                  color="bpim-muted"
                  transition="colors"
                  _hover={{ color: "bpim-text" }}
                >
                  <Box as={Pencil} h={3} w={3} />
                </Box>
                <Box
                  as="button"
                  onClick={edit.onDelete}
                  rounded
                  p={1}
                  color="bpim-muted"
                  transition="colors"
                  _hover={{ color: "red-400" }}
                >
                  <Box as={Trash2} h={3} w={3} />
                </Box>
              </>
            )}
          </Flex>
        </Flex>
      </DashCard>
    </Flex>
  );
}

export default SongNoteCard;
