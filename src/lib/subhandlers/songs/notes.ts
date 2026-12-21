import type { NextApiRequest } from "next";
import { songNotesRepo } from "@/lib/db/domains/songNotes";
import { songNotesAggregateRepo } from "@/lib/db/aggregates/songNotes";
import { resolveOptionalUid } from "@/middlewares/api/resolveOptionalUid";
import { err, ok } from "@/middlewares/api/apiResult";
import { num } from "./_shared";
import type { SongNoteSpot } from "@/types/songs/songNotes";
import { type HandleOutcome } from "@/lib/subhandlers/shared";

const MAX_MEASURE = 999;
const MAX_POS = 1000;

const isIntIn = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;

/** 本文に付いた譜面の上の位置。どちらもなければ null（譜面全体へのメモ）、おかしな値なら undefined */
function parseSpot({ measure, pos }: Record<string, unknown>): SongNoteSpot | null | undefined {
  if (measure == null && pos == null) return null;
  return isIntIn(measure, 1, MAX_MEASURE) && isIntIn(pos, 0, MAX_POS) ? { measure, pos } : undefined;
}

export async function handleSongNotesList(
  req: NextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const songId = num(req.query.songId);
  if (songId === null) {
    return {
      result: err(400, "Invalid songId"),
      targetUserId: "",
      viewerId: null,
    };
  }
  const sort = req.query.sort === "bpi" ? "bpi" : "latest";
  const viewerId = (await resolveOptionalUid(req)) ?? null;
  const notes = await songNotesAggregateRepo.getNotes(
    songId,
    viewerId ?? undefined,
    sort,
  );
  return { result: ok(notes), targetUserId: "", viewerId };
}

/** POST /songs/[songId]/notes （v1 は 201） */
export async function handleCreateSongNote(
  req: NextApiRequest,
): Promise<HandleOutcome<unknown>> {
  const songId = num(req.query.songId);
  if (songId === null) {
    return {
      result: err(400, "Invalid songId"),
      targetUserId: "",
      viewerId: null,
    };
  }
  const uid = (await resolveOptionalUid(req)) ?? null;
  const b = { targetUserId: uid ?? "", viewerId: uid };
  if (!uid) return { result: err(401, "Unauthorized"), ...b };

  const { body } = req.body ?? {};
  if (typeof body !== "string" || body.trim().length === 0) {
    return { result: err(400, "body is required"), ...b };
  }
  if (body.trim().length > 2000) {
    return { result: err(400, "body too long (max 2000)"), ...b };
  }
  const spot = parseSpot(req.body);
  if (spot === undefined) return { result: err(400, "Invalid position"), ...b };
  const id = await songNotesRepo.createNote(songId, uid, body.trim(), spot);
  return { result: ok({ id }), successStatus: 201, ...b };
}

/** PATCH /songs/[songId]/notes/[noteId] */
