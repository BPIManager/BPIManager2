import { useEffect, useRef, useState } from "react";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export interface AreaRankProps {
  area: string;
  rank: number;
  total: number;
  details: {
    summary: string;
    notes: readonly string[];
    ranking: { href: string; label: string };
  };
}

export default function AreaRank({ area, rank, total, details }: AreaRankProps) {
  const [open, setOpen] = useState(false);
  const hoverOnly = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  function cancelHoverClose() {
    clearTimeout(closeTimer.current);
  }

  function closeAfterHover() {
    cancelHoverClose();
    if (hoverOnly.current) closeTimer.current = setTimeout(() => setOpen(false), 200);
  }

  return (
    <Popover open={open} onOpenChange={(next) => {
      cancelHoverClose();
      if (next) hoverOnly.current = false;
      setOpen(next);
    }}>
      <PopoverTrigger
        type="button"
        className="inline-flex w-fit items-center gap-1.5 rounded-full border border-bpim-border bg-bpim-surface-2 px-2 py-1 text-xs text-bpim-text hover:border-bpim-primary focus-visible:outline-2 focus-visible:outline-bpim-primary"
        onPointerEnter={(event) => {
          if (event.pointerType !== "mouse") return;
          cancelHoverClose();
          if (!open) {
            hoverOnly.current = true;
            setOpen(true);
          }
        }}
        onPointerLeave={closeAfterHover}
        onClick={(event) => {
          if (open && hoverOnly.current) {
            event.preventDefault();
            cancelHoverClose();
            hoverOnly.current = false;
          }
        }}
      >
        {area}
        <span className="font-mono font-bold tabular-nums">{rank} / {total}</span>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        aria-label={details.summary}
        className="max-w-[calc(100vw-2rem)] p-3"
        onPointerEnter={cancelHoverClose}
        onPointerLeave={closeAfterHover}
        onOpenAutoFocus={(event) => { if (hoverOnly.current) event.preventDefault(); }}
        onCloseAutoFocus={(event) => { if (hoverOnly.current) event.preventDefault(); }}
      >
        <div className="flex flex-col gap-1 text-xs leading-relaxed">
          <p className="font-bold">{details.summary}</p>
          {details.notes.map((note) => <p key={note}>{note}</p>)}
        </div>
        <Button asChild variant="outline" size="sm" className="w-fit text-bpim-primary">
          <Link href={details.ranking.href} onClick={() => setOpen(false)}>
            <ExternalLink aria-hidden className="size-3.5" />
            {details.ranking.label}
          </Link>
        </Button>
      </PopoverContent>
    </Popover>
  );
}
