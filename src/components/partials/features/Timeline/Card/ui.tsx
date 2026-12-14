import { Swords, Crown } from "lucide-react";
import dayjs from "@/lib/dayjs";
import { TimelineEntry } from "@/types/social/timeline";
import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text, { type TextColor } from "@/components/ui/complex/typography/text";
import { Grid, Stack, Inline } from "@/components/ui/complex/layout/layout";

const TimelineItem = ({ entry }: { entry: TimelineEntry }) => {
  const { t } = useTranslation();
  const { opponentScore: opp, viewerScore: viewer, isOvertaken } = entry;

  const hasViewerScore = !!viewer;

  const vsEx = hasViewerScore ? viewer.exScore - opp.currentEx : 0;
  const vsBpi = hasViewerScore ? viewer.bpi - opp.currentBpi : 0;

  const isCurrentlyWinning = hasViewerScore && vsEx >= 0;
  const isCurrentlyLosing = hasViewerScore && vsEx < 0;

  return (
    <div
      className={cn(
        "p-3 border-b transition-all duration-200",
        isOvertaken
          ? "bg-bpim-danger/10 border-red-900/50"
          : isCurrentlyLosing
            ? "bg-bpim-danger/5 border-red-900/30"
            : isCurrentlyWinning
              ? "bg-green-500/5 border-green-900/30"
              : "bg-bpim-bg/60 border-bpim-border",
      )}
    >
      <Grid templateColumns="timeline-auto" gap="lg">
        <div>
          <Link href={`/rivals/${entry.userId}`}>
            <Avatar className="h-8 w-8 border border-bpim-border">
              <AvatarImage src={entry.profileImage ?? ""} />
              <AvatarFallback>{entry.userName.slice(0, 2)}</AvatarFallback>
            </Avatar>
          </Link>
        </div>

        <div className="min-w-0">
          <Stack gap="sm">
            <Inline gap="none" align="center" justify="between">
              <Inline textSize="xs" gap="md" align="center">
                <Link
                  href={`/rivals/${entry.userId}`}
                  className="font-bold text-bpim-text hover:underline truncate max-w-30"
                >
                  {entry.userName}
                </Link>

                {isCurrentlyLosing && (
                  <Badge
                    variant="destructive"
                    className="h-4 px-1.5 text-[9px] rounded-full gap-1"
                  >
                    <Swords className="h-2.5 w-2.5" /> {t("rivals.card.lose")}
                  </Badge>
                )}
                {isCurrentlyWinning && (
                  <Badge className="h-4 px-1.5 text-[9px] rounded-full gap-1 bg-green-600 hover:bg-green-600 text-bpim-text border-none">
                    <Crown className="h-2.5 w-2.5" /> {t("rivals.card.win")}
                  </Badge>
                )}
              </Inline>
              <Text variant="caption">{dayjs(entry.lastPlayed).fromNow()}</Text>
            </Inline>

            <Stack
              background="background-soft"
              gap="md"
              radius="md"
              border="default"
              padding="md"
            >
              <Inline gap="none" align="center" justify="between">
                <Text variant="strong-small" truncate>
                  {entry.title}
                </Text>
                <Text
                  variant="inherit"
                  as="span"
                  className={cn(
                    "px-1.5 py-0.5 rounded-sm text-[9px] font-bold text-bpim-text uppercase",
                    diffColors[entry.difficulty] || "bg-slate-700",
                  )}
                >
                  {entry.difficulty}
                </Text>
              </Inline>

              <ComparisonRow
                label="BPI"
                oppValue={opp.currentBpi}
                oppGrowth={opp.diffBpi}
                viewerValue={viewer?.bpi}
                diff={vsBpi}
                color="warning"
                isFloat
              />

              <ComparisonRow
                label="EX"
                oppValue={opp.currentEx}
                oppGrowth={opp.diffEx}
                viewerValue={viewer?.exScore}
                diff={vsEx}
                color="text"
              />
            </Stack>
          </Stack>
        </div>
      </Grid>
    </div>
  );
};

const ComparisonRow = ({
  label,
  oppValue,
  oppGrowth,
  viewerValue,
  diff,
  color,
  isFloat = false,
}: {
  label: string;
  oppValue: number;
  oppGrowth?: number | null;
  viewerValue?: number;
  diff?: number | null;
  color: TextColor;
  isFloat?: boolean;
}) => {
  const format = (v: number) => (isFloat ? v.toFixed(2) : v);
  const hasViewer = viewerValue !== undefined;

  return (
    <Grid
      templateColumns="timeline"
      textFamily="mono"
      gap="xs"
      align="center"
      fullWidth
    >
      <Text variant="inherit" size="9px" weight="bold" color="muted">
        {label}
      </Text>

      <Text
        as="span"
        variant="inherit"
        size="11px"
        weight="bold"
        align="right"
        color={color}
      >
        {format(oppValue)}
      </Text>

      <Inline foreground="success" gap="none" align="stretch" justify="end">
        {oppGrowth && oppGrowth > 0 ? (
          <Text variant="inherit" size="9px" weight="bold">
            +{format(oppGrowth)}
          </Text>
        ) : (
          <Text opacity={20} variant="inherit" size="9px">
            -
          </Text>
        )}
      </Inline>

      <Text
        variant="inherit"
        as="span"
        className={cn(
          "text-[11px] font-bold text-right",
          hasViewer ? "text-bpim-muted" : "text-bpim-subtle",
        )}
      >
        {hasViewer ? format(viewerValue) : "---"}
      </Text>

      <Inline gap="none" align="stretch" justify="end">
        {hasViewer ? (
          <Text
            variant="inherit"
            as="span"
            className={cn(
              "inline-flex items-center justify-center h-3.5 min-w-9.5 px-1 rounded-sm text-[10px] font-bold border",
              (diff ?? 0) >= 0
                ? "border-green-900 text-bpim-success bg-green-500/5"
                : "border-red-900 text-bpim-danger bg-bpim-danger/5",
            )}
          >
            {(diff ?? 0) >= 0 ? "+" : ""}
            {format(diff ?? 0)}
          </Text>
        ) : (
          <div className="w-9.5" />
        )}
      </Inline>
    </Grid>
  );
};

export default TimelineItem;
