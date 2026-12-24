import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import LoginRequiredTabContent from "@/components/partials/common/Auth/LoginRequiredTabContent";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { useUser } from "@/contexts/users/UserContext";
import { useSongNotes } from "@/hooks/songs/useSongNotes";
import { useTranslation } from "@/hooks/common/useTranslation";
import SongNoteCard from "@/components/partials/common/Songs/SongNoteCard";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import NotesSkeleton from "./skeleton";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { FilterSelect } from "@/components/partials/common/ListControls/FilterControls";

interface NotesProps {
  songId: number;
  /** 譜面の上の位置を押したとき */
  onSpot: (spot: SongNoteSpot) => void;
}

/** 攻略メモ。譜面の上に付けたコメントも並べる */
function Notes({ songId, onSpot }: NotesProps) {
  const { t } = useTranslation();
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
    <Flex as="section" direction="col" gap={3}>
      <Flex align="center" justify="between" gap={2}>
        <Text as="h3" textStyle="heading" tone="default" whitespace="nowrap">
          {t("songDetail.notes.title")}
        </Text>
        <Box w={48}>
          <FilterSelect
            label={t("songDetail.notes.sort")}
            value={sort}
            onValueChange={(v) => setSort(v as typeof sort)}
            options={[
              { value: "latest", label: t("songDetail.notes.sortLatest") },
              { value: "bpi", label: t("songDetail.notes.sortBpi") },
            ]}
          />
        </Box>
      </Flex>

      {isLoggedIn ? (
        <Flex asChild direction="col" gap={2}>
          <DashCard padding="md">
            <Box asChild resize="none" textStyle="lead" tone="default">
              <Textarea
                value={composeBody}
                onChange={(e) => setComposeBody(e.target.value)}
                placeholder={t("songDetail.notes.placeholder")}
                maxLength={2000}
                rows={3}
              />
            </Box>
            <Flex align="center" justify="between">
              <Text textStyle="caption" tone="muted">
                {composeBody.length}/2000
              </Text>
              <Box asChild h={7} textStyle="bodyStrong" tone="inverse">
                <Button
                  shape="pill"
                  size="sm"
                  disabled={!composeBody.trim() || submitting}
                  onClick={handleSubmit}
                >
                  {t("songDetail.notes.post")}
                </Button>
              </Box>
            </Flex>
          </DashCard>
        </Flex>
      ) : (
        <LoginRequiredTabContent feature={t("songDetail.notes.title")} />
      )}

      {isLoading ? (
        <NotesSkeleton />
      ) : notes.length === 0 ? (
        <EmptyState size="compact" title={t("songDetail.notes.empty")} />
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
        title={t("songDetail.notes.deleteTitle")}
        description={t("songDetail.notes.deleteDesc")}
        confirmLabel={t("songDetail.notes.delete")}
        isDestructive
      />
    </Flex>
  );
}

export default Notes;
