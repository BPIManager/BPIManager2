import { useState } from "react";
import { Clock, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import LoginRequiredTabContent from "@/components/partials/common/Auth/LoginRequiredTabContent";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { useUser } from "@/contexts/users/UserContext";
import { useSongNotes } from "@/hooks/songs/useSongNotes";
import SongNoteCard from "@/components/partials/common/Songs/SongNoteCard";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import SortButton from "@/components/partials/common/Songs/SortButton";
import NotesSkeleton from "./skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface NotesProps {
  songId: number;
  /** 譜面の上の位置を押したとき */
  onSpot: (spot: SongNoteSpot) => void;
}

/** 攻略メモ。譜面の上に付けたコメントも並べる */
function Notes({ songId, onSpot }: NotesProps) {
  const { fbUser } = useUser();
  const isLoggedIn = !!fbUser?.uid;

  const {
    notes,
    isLoading,
    sort,
    setSort,
    createNote,
    updateNote,
    deleteNote,
    toggleUpvote,
  } = useSongNotes(songId, fbUser ?? null);

  const [composeBody, setComposeBody] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  async function handleSubmit() {
    if (!composeBody.trim()) return;
    setSubmitting(true);
    try {
      await createNote(composeBody.trim());
      setComposeBody("");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteConfirm() {
    if (deletingId === null) return;
    await deleteNote(deletingId);
    setDeletingId(null);
  }

  return (
    <Flex as="section" direction="col" gap={4}>
      <Text as="h3" fontSize="sm" fontWeight="bold" color="bpim-text">
        攻略メモ
      </Text>
      <Flex align="center" gap={2}>
        <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
          並び替え
        </Text>
        <SortButton
          active={sort === "latest"}
          icon={<Box as={Clock} h={3} w={3} />}
          label="最新順"
          onClick={() => setSort("latest")}
        />
        <SortButton
          active={sort === "bpi"}
          icon={<Box as={TrendingUp} h={3} w={3} />}
          label="投稿者の総合BPIが高い順"
          onClick={() => setSort("bpi")}
        />
      </Flex>

      {isLoggedIn ? (
        <Flex asChild p={3} direction="col" gap={2}>
          <DashCard>
            <Box
              asChild
              resize="none"
              bg="bpim-bg"
              borderColor="bpim-border"
              color="bpim-text"
              fontSize="sm"
              _placeholder={{ color: "bpim-muted/50" }}
              _focusVisible={{ ringColor: "bpim-primary" }}
            >
              <Textarea
                value={composeBody}
                onChange={(e) => setComposeBody(e.target.value)}
                placeholder="楽曲の攻略メモを投稿しましょう。当たり譜面の判別方法、ギアチェンのタイミングなどを自由に残すことができます。(最大2000文字)"
                maxLength={2000}
                rows={3}
              />
            </Box>
            <Flex align="center" justify="between">
              <Text fontSize="2xs" color="bpim-muted">
                {composeBody.length}/2000
              </Text>
              <Box
                asChild
                h={7}
                rounded="full"
                bg="bpim-primary"
                color="bpim-bg"
                fontWeight="bold"
                fontSize="xs"
                _hover={{ bg: "bpim-primary/80" }}
                _disabled={{ opacity: 40 }}
              >
                <Button
                  size="sm"
                  disabled={!composeBody.trim() || submitting}
                  onClick={handleSubmit}
                >
                  投稿する
                </Button>
              </Box>
            </Flex>
          </DashCard>
        </Flex>
      ) : (
        <LoginRequiredTabContent feature="攻略メモ" />
      )}

      {isLoading ? (
        <NotesSkeleton />
      ) : notes.length === 0 ? (
        <EmptyState size="compact" title={<>まだ攻略メモがありません</>} />
      ) : (
        <Flex direction="col" gap={2}>
          {notes.map((note) => (
            <SongNoteCard
              key={note.id}
              note={note}
              isLoggedIn={isLoggedIn}
              edit={{
                onSave: (newBody) => updateNote(note.id, newBody),
                onDelete: () => setDeletingId(note.id),
              }}
              onToggleUpvote={() => toggleUpvote(note.id, note.upvoted)}
              onSpot={onSpot}
            />
          ))}
        </Flex>
      )}

      <ActionConfirmDialog
        isOpen={deletingId !== null}
        onClose={() => setDeletingId(null)}
        onConfirm={handleDeleteConfirm}
        title="メモを削除"
        description="このメモを削除しますか？この操作は取り消せません。"
        confirmLabel="削除"
        isDestructive
      />
    </Flex>
  );
}

export default Notes;
