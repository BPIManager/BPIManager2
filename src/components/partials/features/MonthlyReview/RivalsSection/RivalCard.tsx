import type { MonthlyReviewData } from "@/types/stats/monthlyReview";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import RivalSongs from "./RivalSongs";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

function RivalCard({
  rival,
  index,
  inView,
}: {
  rival: MonthlyReviewData["rivals"][number];
  index: number;
  inView: boolean;
}) {
  return (
    <div
      className="rounded-2xl p-4"
      style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.08)",
        animation: inView
          ? `rivalIn 0.6s cubic-bezier(0.22,1,0.36,1) ${index * 0.1}s both`
          : "none",
      }}
    >
      <Inline gap="lg" align="center">
        <Avatar className="h-9 w-9 shrink-0">
          <AvatarImage src={rival.profileImage ?? ""} alt={rival.userName} />
          <AvatarFallback
            className="text-xs"
            style={{
              background: "rgba(255,255,255,0.08)",
              color: "rgba(255,255,255,0.5)",
            }}
          >
            {rival.userName[0]}
          </AvatarFallback>
        </Avatar>
        <Text
          grow
          style={{
            color: "rgba(255,255,255,0.85)",
            fontSize: "1rem",
          }}
          variant="inherit"
          weight="bold"
          truncate
        >
          {rival.userName}
        </Text>
        <Inline gap="sm" wrap align="center" justify="end">
          {rival.bpiGrowth !== null && (
            <Text
              paddingX="md"
              paddingY="micro"
              className="rounded-full"
              style={{
                background:
                  rival.bpiGrowth >= 0
                    ? "rgba(52,211,153,0.1)"
                    : "rgba(248,113,113,0.1)",
                color: rival.bpiGrowth >= 0 ? "#34d399" : "#f87171",
                border: `1px solid ${rival.bpiGrowth >= 0 ? "rgba(52,211,153,0.25)" : "rgba(248,113,113,0.25)"}`,
              }}
              variant="inherit"
              size="10px"
              weight="bold"
              tabular
            >
              BPI {rival.bpiGrowth >= 0 ? "+" : ""}
              {rival.bpiGrowth.toFixed(2)}
            </Text>
          )}
          {rival.newWins > 0 && (
            <Text
              paddingX="md"
              paddingY="micro"
              className="rounded-full"
              style={{
                background: "rgba(52,211,153,0.15)",
                color: "#34d399",
                border: "1px solid rgba(52,211,153,0.3)",
              }}
              variant="inherit"
              size="10px"
              weight="black"
            >
              ↑{rival.newWins} WIN
            </Text>
          )}
          {rival.newLosses > 0 && (
            <Text
              paddingX="md"
              paddingY="micro"
              className="rounded-full"
              style={{
                background: "rgba(248,113,113,0.15)",
                color: "#f87171",
                border: "1px solid rgba(248,113,113,0.3)",
              }}
              variant="inherit"
              size="10px"
              weight="black"
            >
              ↓{rival.newLosses} LOSE
            </Text>
          )}
        </Inline>
      </Inline>
      {rival.topWinningSongs.length > 0 && (
        <RivalSongs songs={rival.topWinningSongs} baseDelay={index * 0.1} />
      )}
    </div>
  );
}

export default RivalCard;
