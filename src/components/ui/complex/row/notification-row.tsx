import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ScoreDelta from "@/components/ui/complex/value/score-delta";

export interface NotificationRowProps {
  href: string;
  sender: { name: string; image?: string | null };
  time: { iso: string; label: string };
  message: string | { song: { title: string; difficulty?: string }; after: string };
  scores?: readonly { label: string; value: number }[];
  exDelta?: number;
}

export default function NotificationRow({ href, sender, time, message, scores, exDelta }: NotificationRowProps) {
  return (
    <Link href={href} className="flex items-start gap-3 rounded-lg p-3 text-bpim-text hover:bg-bpim-overlay/50 focus-visible:outline-2 focus-visible:outline-bpim-primary">
      <Avatar className="size-8 shrink-0">
        {sender.image && <AvatarImage src={sender.image} alt="" />}
        <AvatarFallback aria-hidden>{sender.name.slice(0, 2)}</AvatarFallback>
      </Avatar>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
          <span className="wrap-anywhere text-sm font-bold">{sender.name}</span>
          <time dateTime={time.iso} className="text-xs text-bpim-muted">{time.label}</time>
        </div>
        <p className="text-xs">
          {typeof message === "string" ? message : (
            <>
              <strong className="font-bold text-bpim-primary">
                {message.song.title}
                {message.song.difficulty && `[${message.song.difficulty.charAt(0).toUpperCase()}]`}
              </strong>
              {message.after}
            </>
          )}
        </p>
        {(scores?.length || exDelta !== undefined) ? (
          <div className="flex flex-wrap items-center gap-2 text-xs">
            {scores?.map(({ label, value }) => (
              <span key={label} className="flex items-baseline gap-1 text-bpim-muted">
                {label}<span className="font-mono tabular-nums text-bpim-text">{value}</span>
              </span>
            ))}
            {exDelta !== undefined && <ScoreDelta unit="ex" value={exDelta} />}
          </div>
        ) : null}
      </div>
    </Link>
  );
}
