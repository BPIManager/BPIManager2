import { Swords, User, ChevronRight } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

interface ModeSwitchBannerProps {
  type: "user" | "rival";
  targetUserId: string;
  isMe: boolean;
}

const ModeSwitchBanner = ({
  type,
  targetUserId,
  isMe,
}: ModeSwitchBannerProps) => {
  if (isMe) return null;

  const isRivalMode = type === "rival";

  return (
    <div
      className={cn(
        "mb-4 flex flex-wrap items-center gap-4 rounded-lg border p-3",
        isRivalMode
          ? "border-orange-500/30 bg-orange-500/10"
          : "border-blue-500/30 bg-bpim-primary/10",
      )}
    >
      <Inline minWidth="fit" gap="md" align="center" grow>
        <Swords
          className={cn(
            "h-4 w-4",
            isRivalMode ? "text-bpim-warning" : "text-bpim-text",
          )}
        />
        <Text
          variant="inherit"
          as="span"
          className={cn(
            "text-xs font-bold whitespace-nowrap",
            isRivalMode ? "text-bpim-warning" : "text-bpim-primary",
          )}
        >
          {isRivalMode ? "ライバル比較モード" : "スコアを比較しますか?"}
        </Text>
      </Inline>

      <Button
        asChild
        variant="outline"
        size="xs"
        className={cn(
          "",
          isRivalMode
            ? "border-orange-500/50 hover:bg-orange-500/20"
            : "border-blue-500/50",
        )}
        height={"7"}
        paddingX={"md"}
        textWeight={"bold"}
        transition={"all"}
        foreground={
          !isRivalMode ? "primary" : isRivalMode ? "warning" : undefined
        }
        hoverBackground={!isRivalMode ? "primary-muted" : undefined}
      >
        <Link
          href={
            isRivalMode ? `/users/${targetUserId}` : `/rivals/${targetUserId}`
          }
        >
          {isRivalMode ? (
            <User className="mr-1 h-3.5 w-3.5" />
          ) : (
            <Swords className="mr-1 h-3.5 w-3.5" />
          )}
          <span>{isRivalMode ? "プロフィールを表示" : "スコア比較モード"}</span>
          <ChevronRight className="ml-1 h-3.5 w-3.5" />
        </Link>
      </Button>
    </div>
  );
};

export default ModeSwitchBanner;
