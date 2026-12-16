import { useState } from "react";
import { ThumbsUp, Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import type { SongNote } from "@/hooks/songs/useSongNotes";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import { formatSpot } from "@/utils/songs/chartElements";
import { formatDate } from "@/utils/common/formatDate";
import DashCard from "@/components/ui/complex/dash-card";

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
function SongNoteCard({ note, isLoggedIn, edit, onToggleUpvote, onSpot }: SongNoteCardProps) {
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

  const spot = note.measure !== null && note.pos !== null ? { measure: note.measure, pos: note.pos } : null;

  const bpiLabel =
    note.authorTotalBpi !== null
      ? `BPI ${note.authorTotalBpi.toFixed(2)}`
      : "BPI ---";

  return (
    <DashCard className="p-3 flex flex-col gap-2">
      {spot && onSpot && (
        <button type="button" onClick={() => onSpot(spot)} className="self-start rounded-md bg-bpim-info/20 px-2 py-0.5 text-xs font-bold text-bpim-info transition-colors hover:bg-bpim-info/40 focus-visible:outline-2 focus-visible:outline-bpim-primary">
          {formatSpot(spot)}
        </button>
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
          <div className="flex items-center justify-between">
            <span className="text-2xs text-bpim-muted">
              {editBody.length}/2000
            </span>
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setIsEditing(false)}
                className="h-6 text-xs text-bpim-muted"
              >
                キャンセル
              </Button>
              <Button
                size="sm"
                disabled={!editBody.trim()}
                onClick={handleSave}
                className="h-6 rounded-full bg-bpim-primary text-bpim-bg font-bold text-xs hover:bg-bpim-primary/80"
              >
                保存
              </Button>
            </div>
          </div>
        </>
      ) : (
        <p className="text-sm text-bpim-text whitespace-pre-wrap wrap-break-word">
          {note.body}
        </p>
      )}

      <div className="flex items-center justify-between gap-2 pt-1 border-t border-bpim-border/50">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-bpim-overlay px-2 py-0.5 text-2xs font-mono font-bold text-bpim-muted">
            {bpiLabel}
          </span>
          <span className="text-2xs text-bpim-muted/50">
            {formatDate(note.updatedAt)}
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={isLoggedIn ? onToggleUpvote : undefined}
            disabled={!isLoggedIn}
            className={`flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-bold transition-colors ${
              note.upvoted
                ? "bg-bpim-primary/20 text-bpim-primary"
                : "text-bpim-muted hover:text-bpim-text disabled:opacity-40"
            }`}
          >
            <ThumbsUp className="h-3 w-3" />
            <span>{note.upvoteCount}</span>
          </button>

          {edit && note.editable && !isEditing && (
            <>
              <button
                onClick={startEdit}
                className="rounded p-1 text-bpim-muted hover:text-bpim-text transition-colors"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                onClick={edit.onDelete}
                className="rounded p-1 text-bpim-muted hover:text-red-400 transition-colors"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </>
          )}
        </div>
      </div>
    </DashCard>
  );
}

export default SongNoteCard;
