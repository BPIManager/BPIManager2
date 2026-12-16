import { useState } from "react";
import { Clock, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import LoginRequiredTabContent from "@/components/partials/common/Auth/LoginRequiredTabContent";
import ActionConfirmDialog from "@/components/ui/complex/action-confirm-dialog";
import { useUser } from "@/contexts/users/UserContext";
import { useSongNotes } from "@/hooks/songs/useSongNotes";
import SongNoteCard from "@/components/partials/common/Songs/SongNoteCard";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import SortButton from "@/components/partials/common/Songs/SortButton";
import NotesSkeleton from "./skeleton";
import DashCard from "@/components/ui/complex/dash-card";
import EmptyState from "@/components/ui/complex/empty-state";

interface NotesProps {
  songId: number;
  /** 譜面の上の位置を押したとき */
  onSpot: (spot: SongNoteSpot) => void;
}

/** 攻略メモ。譜面の上に付けたコメントも並べる */
function Notes({ songId, onSpot }: NotesProps) {
  const { fbUser } = useUser();
  const isLoggedIn = !!fbUser?.uid;

  const { notes, isLoading, sort, setSort, createNote, updateNote, deleteNote, toggleUpvote } =
    useSongNotes(songId, fbUser ?? null);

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
    <section className="flex flex-col gap-4">
      <h3 className="text-sm font-bold text-bpim-text">攻略メモ</h3>
      <div className="flex items-center gap-2">
        <span className="text-xs font-bold text-bpim-muted">並び替え</span>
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
      </div>

      {isLoggedIn ? (
        <DashCard className="p-3 flex flex-col gap-2">
          <Textarea
            value={composeBody}
            onChange={(e) => setComposeBody(e.target.value)}
            placeholder="楽曲の攻略メモを投稿しましょう。当たり譜面の判別方法、ギアチェンのタイミングなどを自由に残すことができます。(最大2000文字)"
            maxLength={2000}
            rows={3}
            className="resize-none bg-bpim-bg border-bpim-border text-bpim-text text-sm placeholder:text-bpim-muted/50 focus-visible:ring-bpim-primary"
          />
          <div className="flex items-center justify-between">
            <span className="text-2xs text-bpim-muted">
              {composeBody.length}/2000
            </span>
            <Button
              size="sm"
              disabled={!composeBody.trim() || submitting}
              onClick={handleSubmit}
              className="h-7 rounded-full bg-bpim-primary text-bpim-bg font-bold text-xs hover:bg-bpim-primary/80 disabled:opacity-40"
            >
              投稿する
            </Button>
          </div>
        </DashCard>
      ) : (
        <LoginRequiredTabContent feature="攻略メモ" />
      )}

      {isLoading ? (
        <NotesSkeleton />
      ) : notes.length === 0 ? (
        <EmptyState
          size="compact"
          title={
            <>
              まだ攻略メモがありません
            </>
          }
        />
      ) : (
        <div className="flex flex-col gap-2">
          {notes.map((note) => (
            <SongNoteCard
              key={note.id}
              note={note}
              isLoggedIn={isLoggedIn}
              edit={{ onSave: (newBody) => updateNote(note.id, newBody), onDelete: () => setDeletingId(note.id) }}
              onToggleUpvote={() => toggleUpvote(note.id, note.upvoted)}
              onSpot={onSpot}
            />
          ))}
        </div>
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
  );
}

export default Notes;
