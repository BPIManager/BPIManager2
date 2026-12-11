import { beforeEach, describe, expect, it, vi } from "vitest";
import type { NextApiRequest } from "next";

const createNote = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/domains/songNotes", () => ({ songNotesRepo: { createNote } }));
vi.mock("@/lib/db/aggregates/songNotes", () => ({ songNotesAggregateRepo: {} }));
vi.mock("@/middlewares/api/resolveOptionalUid", () => ({ resolveOptionalUid: async () => "user-1" }));

import { handleCreateSongNote } from "@/lib/subhandlers/songs/notes";

const post = (body: unknown) => handleCreateSongNote({ query: { songId: "9" }, body } as unknown as NextApiRequest);

describe("handleCreateSongNote", () => {
  beforeEach(() => createNote.mockReset().mockResolvedValue(1));

  it("位置がなければ、譜面全体へのメモとして保存する", async () => {
    await post({ body: " メモ " });
    expect(createNote).toHaveBeenCalledWith(9, "user-1", "メモ", null);
  });

  it("譜面の上の位置を付けて保存する", async () => {
    await post({ body: "メモ", measure: 35, pos: 0 });
    expect(createNote).toHaveBeenCalledWith(9, "user-1", "メモ", { measure: 35, pos: 0 });
  });

  it.each([{ measure: 35 }, { pos: 8 }, { measure: 0, pos: 0 }, { measure: 1.5, pos: 0 }, { measure: "35", pos: 0 }, { measure: 35, pos: -8 }])("おかしな位置 %o は受け付けない", async (spot) => {
    const { result } = await post({ body: "メモ", ...spot });
    expect(result).toMatchObject({ ok: false, status: 400 });
    expect(createNote).not.toHaveBeenCalled();
  });
});
