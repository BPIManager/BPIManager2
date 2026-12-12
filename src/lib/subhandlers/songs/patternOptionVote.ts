import type { NextApiRequest } from "next";
import { songOptionVotesRepo } from "@/lib/db/domains/songOptionVotes";
import { toErrorMessage } from "@/lib/subhandlers/shared";
import { err, ok } from "@/middlewares/api/apiResult";
import { resolveOptionalUid } from "@/middlewares/api/resolveOptionalUid";
import type { HandlerResult } from "@/types/api";
import { PLAY_OPTIONS, type PlayOption, type PlaySideKey } from "@/types/songs/playOptions";
import { num } from "./_shared";

const isOption = (v: unknown): v is PlayOption => PLAY_OPTIONS.includes(v as PlayOption);
const isSide = (v: unknown): v is PlaySideKey => v === "1P" || v === "2P";

/** POST・DELETE /songs/[songId]/patterns/options/vote。body は { side, option } */
export async function handleSongPlayOptionVote(req: NextApiRequest): Promise<HandlerResult<{ ok: true }>> {
  const songId = num(req.query.songId);
  if (songId === null) return err(400, "Invalid songId");
  const { side, option } = req.body ?? {};
  if (!isSide(side) || !isOption(option)) return err(400, "Invalid side or option");
  const uid = await resolveOptionalUid(req);
  if (!uid) return err(401, "Unauthorized");
  try {
    if (req.method === "POST") await songOptionVotesRepo.vote(songId, side, option, uid);
    else await songOptionVotesRepo.deleteVote(songId, side, option, uid);
    return ok({ ok: true });
  } catch (error: unknown) {
    return err(500, toErrorMessage(error));
  }
}
