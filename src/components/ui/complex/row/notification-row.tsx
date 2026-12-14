import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ScoreDelta from "@/components/ui/complex/value/score-delta";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export interface NotificationRowProps {
  href: string;
  sender: { name: string; image?: string | null };
  time: { iso: string; label: string };
  message:
    string | { before?: string; song: { title: string; difficulty?: string }; after: string };
  scores?: readonly { label: string; value: number }[];
  exDelta?: number;
}

export default function NotificationRow({
  href,
  sender,
  time,
  message,
  scores,
  exDelta,
}: NotificationRowProps) {
  return (
    <Link
      href={href}
      className="flex items-start gap-3 rounded-lg p-3 text-bpim-text hover:bg-bpim-overlay/50 focus-visible:outline-2 focus-visible:outline-bpim-primary"
    >
      <Avatar className="size-8 shrink-0">
        {sender.image && <AvatarImage src={sender.image} alt="" />}
        <AvatarFallback aria-hidden>{sender.name.slice(0, 2)}</AvatarFallback>
      </Avatar>
      <Stack gap="xs" minWidth="0" grow>
        <Inline gapX="md" gapY="xs" wrap align="baseline" justify="between">
          <Text variant="inherit" size="sm" weight="bold" wrap="anywhere">
            {sender.name}
          </Text>
          <Text
            dateTime={time.iso}
            as="time"
            variant="inherit"
            size="xs"
            color="muted"
          >
            {time.label}
          </Text>
        </Inline>
        <Text variant="inherit" as="p" size="xs">
          {typeof message === "string" ? (
            message
          ) : (
            <>
              {message.before}
              <Text variant="inherit" as="strong" weight="bold" color="primary">
                {message.song.title}
                {message.song.difficulty &&
                  `[${message.song.difficulty.charAt(0).toUpperCase()}]`}
              </Text>
              {message.after}
            </>
          )}
        </Text>
        {scores?.length || exDelta !== undefined ? (
          <Inline textSize="xs" gap="md" wrap align="center">
            {scores?.map(({ label, value }) => (
              <Inline key={label} asChild align="baseline" gap="xs">
                <Text variant="inherit" color="muted">
                  {label}
                  <Text variant="inherit" color="text" family="mono" tabular>
                    {value}
                  </Text>
                </Text>
              </Inline>
            ))}
            {exDelta !== undefined && <ScoreDelta unit="ex" value={exDelta} />}
          </Inline>
        ) : null}
      </Stack>
    </Link>
  );
}
