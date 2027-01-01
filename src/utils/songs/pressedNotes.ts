import type { Chart, Note } from "@bpim/textage";

/** 鍵盤の CN の終点（離すところ）は押すノーツではないので除く */
export function pressedNotes({ notes, holds }: Pick<Chart, "notes" | "holds">): Note[] {
  const releases = new Set(holds.flatMap((h) => (h.lane !== 0 && h.tail !== null ? [h.tail] : [])));
  return notes.filter((n) => !releases.has(n.index));
}
