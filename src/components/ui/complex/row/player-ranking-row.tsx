import type { ReactNode } from "react";
import type { RankingEntry } from "@/types/users/ranking";
import PlayerAvatar from "@/components/ui/complex/value/player-avatar";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";
import { clickableProps } from "@/utils/common/clickableProps";
import { cn } from "@/lib/utils";

type Player = Pick<RankingEntry, "rank" | "userId" | "userName" | "profileImage" | "isSelf" | "isPublic">;

export function RankingStat({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone?: "primary" | "warning";
}) {
  return (
    <Stack gap="xs" align="center" noShrink>
      <Text variant="supporting">{label}</Text>
      <Text
        variant="strong-small"
        family="mono"
        tabular
        className={cn(
          "min-w-11 rounded-sm border border-bpim-border bg-bpim-overlay/40 px-1.5 py-0.5 text-center",
          tone === "primary" && "border-bpim-primary text-bpim-primary",
          tone === "warning" && "border-bpim-warning text-bpim-warning",
        )}
      >
        {value}
      </Text>
    </Stack>
  );
}

export default function PlayerRankingRow({
  entry,
  privateLabel,
  details,
  children,
  onSelect,
  size = "sm",
}: {
  entry: Player;
  privateLabel: string;
  details?: ReactNode;
  children: ReactNode;
  onSelect?: (userId: string) => void;
  size?: "sm" | "md";
}) {
  const masked = entry.isPublic === 0 && !entry.isSelf;
  const handleSelect = !masked && onSelect ? () => onSelect(entry.userId) : undefined;

  return (
    <div
      {...(handleSelect && clickableProps(handleSelect))}
      className={cn(
        "flex w-full items-center rounded-lg border px-3 transition-colors",
        size === "md" ? "gap-3 py-2.5" : "gap-2 py-2",
        entry.isSelf ? "border-bpim-primary/50 bg-bpim-primary/10" : "border-bpim-border bg-bpim-surface-2/40",
        handleSelect && "cursor-pointer hover:bg-bpim-overlay/60 focus-visible:outline-2 focus-visible:outline-bpim-primary",
        masked && "opacity-50",
      )}
    >
      <Text
        width={size === "md" ? "8" : "7"}
        variant="muted-strong-small"
        align="right"
        family="mono"
        noShrink
      >
        #{entry.rank}
      </Text>
      <PlayerAvatar name={entry.userName} image={entry.profileImage} masked={masked} size={size} />
      <div className="min-w-0 flex-1">
        <Text as="span" variant="strong-small" display="block" truncate color={entry.isSelf ? "primary" : "text"}>
          {masked ? privateLabel : entry.userName}
        </Text>
        {!masked && details}
      </div>
      {children}
    </div>
  );
}
