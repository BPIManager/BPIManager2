import { useState } from "react";
import { Clock, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import LoginRequiredTabContent from "@/components/partials/common/Auth/LoginRequiredTabContent";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import { useUser } from "@/contexts/users/UserContext";
import { useSongNotes } from "@/hooks/songs/useSongNotes";
import SongNoteCard from "@/components/partials/common/Songs/SongNoteCard";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import SortButton from "@/components/partials/common/Songs/SortButton";
import NotesSkeleton from "./skeleton";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
    <Stack asChild gap="xl">
      <section>
        <Text as="h3" variant="strong">
          攻略メモ
        </Text>
        <Inline gap="md" align="center">
          <Text variant="muted-strong-small">並び替え</Text>
          <SortButton
            active={sort === "latest"}
            icon={<Clock className="h-3 w-3" />}
            label="最新順"
            onClick={() => setSort("latest")}
          />
          <SortButton
            active={sort === "bpi"}
            icon={<TrendingUp className="h-3 w-3" />}
            label="投稿者の総合BPIが高い順"
            onClick={() => setSort("bpi")}
          />
        </Inline>

        {isLoggedIn ? (
          <Stack
            gap="md"
            radius="card"
            border="default"
            surface="base"
            padding="lg"
          >
            <Textarea
              value={composeBody}
              onChange={(e) => setComposeBody(e.target.value)}
              placeholder="楽曲の攻略メモを投稿しましょう。当たり譜面の判別方法、ギアチェンのタイミングなどを自由に残すことができます。(最大2000文字)"
              maxLength={2000}
              rows={3}
              className="resize-none bg-bpim-bg border-bpim-border text-bpim-text text-sm placeholder:text-bpim-muted/50 focus-visible:ring-bpim-primary"
            />
            <Inline gap="none" align="center" justify="between">
              <Text variant="caption">{composeBody.length}/2000</Text>
              <Button
                variant="primary"
                size="sm"
                disabled={!composeBody.trim() || submitting}
                onClick={handleSubmit}
                disabledOpacity={40}
                weight="bold"
              >
                投稿する
              </Button>
            </Inline>
          </Stack>
        ) : (
          <LoginRequiredTabContent feature="攻略メモ" />
        )}

        {isLoading ? (
          <NotesSkeleton />
        ) : notes.length === 0 ? (
          <Text paddingY="4xl" as="p" variant="muted" align="center">
            まだ攻略メモがありません
          </Text>
        ) : (
          <Stack gap="md">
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
          </Stack>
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
      </section>
    </Stack>
  );
}

export default Notes;
