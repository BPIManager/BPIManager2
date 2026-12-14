import { memo } from "react";
import { Lock } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import type { RankingEntry } from "@/types/users/ranking";
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

interface RankingRowProps {
  entry: RankingEntry;
  onClick?: (userId: string) => void;
  style?: React.CSSProperties;
}

const RankingRowComponent = ({ entry, onClick, style }: RankingRowProps) => {
  const isPrivate = entry.isPublic === 0 && !entry.isSelf;
  const bpiStyle = getBpiColorStyle(entry.totalBpi);

  const inner = (
    <div
      className={cn(
        "flex items-center gap-3 rounded-lg border px-3 py-2.5 transition-colors",
        entry.isSelf
          ? "border-bpim-primary/50 bg-bpim-primary/10"
          : "border-bpim-border bg-bpim-surface-2/40",
        !isPrivate && !entry.isSelf && "hover:bg-bpim-overlay/50",
        isPrivate && "opacity-50",
      )}
    >
      <Text
        width="8"
        variant="muted-strong-small"
        align="right"
        family="mono"
        noShrink
      >
        #{entry.rank}
      </Text>

      {isPrivate ? (
        <Inline
          height="8"
          width="8"
          gap="none"
          align="center"
          justify="center"
          noShrink
          radius="full"
          border="default"
          surface="subtle"
        >
          <Lock className="h-3.5 w-3.5 text-bpim-muted" />
        </Inline>
      ) : (
        <Avatar className="h-8 w-8 shrink-0 border border-bpim-border">
          <AvatarImage src={entry.profileImage ?? ""} loading="lazy" />
          <AvatarFallback className="text-[10px]">
            {entry.userName.slice(0, 2)}
          </AvatarFallback>
        </Avatar>
      )}

      <div className="min-w-0 flex-1">
        <Text
          variant="inherit"
          as="span"
          className={cn(
            "block truncate text-xs font-bold",
            entry.isSelf ? "text-bpim-primary" : "text-bpim-text",
          )}
        >
          {isPrivate ? "非公開ユーザー" : entry.userName}
        </Text>
        {!isPrivate && entry.arenaClass && (
          <ArenaClassBadge arenaClass={entry.arenaClass} size="sm" />
        )}
      </div>

      <Inline asChild inline align="center" justify="center">
        <div
          className="min-w-18 rounded-sm border px-2 py-0.5 font-mono text-xs font-bold"
          style={{
            borderColor: bpiStyle.bg,
            backgroundColor: `${bpiStyle.bg}22`,
          }}
        >
          {entry.totalBpi.toFixed(2)}
        </div>
      </Inline>
    </div>
  );

  if (isPrivate) {
    return (
      <div style={style} className="w-full">
        {inner}
      </div>
    );
  }

  return (
    <Button
      variant="unstyled"
      type="button"
      textAlign="left"
      style={style}
      onClick={onClick ? () => onClick(entry.userId) : undefined}
      fullWidth
    >
      {inner}
    </Button>
  );
};

const RankingRow = memo(RankingRowComponent);

export default RankingRow;
