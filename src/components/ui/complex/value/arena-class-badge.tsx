import { getArenaClassColor } from "@/utils/arenaClass";

export default function ArenaClassBadge({ arenaClass }: { arenaClass: string | null | undefined }) {
  if (!arenaClass) return null;

  const { bg, text, border } = getArenaClassColor(arenaClass);
  return (
    <span className="inline-flex rounded border px-1.5 py-0.5 text-xs font-bold" style={{ backgroundColor: bg, color: text, borderColor: border }}>
      {arenaClass}
    </span>
  );
}
