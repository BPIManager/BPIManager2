import { ChevronRight } from "lucide-react";
import type { BatchDetailItem } from "@/types/logs/batchDetail";
import { cn } from "@/lib/utils";
import { getRankDetail } from "@/constants/iidx/rankBorders";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text, { type TextColor } from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const ShareDataRow = ({
  label,
  prev,
  current,
  diff,
  diffColor,
  isBpi = false,
}: {
  label: string;
  prev: number;
  current: number;
  diff: number;
  diffColor: TextColor;
  isBpi?: boolean;
}) => (
  <Inline
    textFamily="mono"
    textSize="sm"
    textLeading="none"
    gap="none"
    align="center"
    justify="between"
    fullWidth
  >
    <Text
      className="w-7.5"
      variant="inherit"
      size="10px"
      weight="bold"
      color="subtle"
    >
      {label}
    </Text>
    <Text className="w-13.75" variant="inherit" color="muted" align="right">
      {isBpi ? prev.toFixed(2) : prev}
    </Text>
    <ChevronRight className="mx-1 h-3 w-3 text-bpim-subtle" />
    <Text
      className="w-13.75"
      variant="inherit"
      weight="bold"
      color="text"
      align="right"
    >
      {isBpi ? current.toFixed(2) : current}
    </Text>
    <Text
      as="span"
      variant="inherit"
      width="15"
      align="right"
      weight="bold"
      color={diffColor}
    >
      +{isBpi ? diff.toFixed(2) : diff}
    </Text>
  </Inline>
);

const ScoreRow = ({
  label,
  prev,
  current,
  diff,
  diffColor,
  isBpi = false,
  isGrowth,
}: {
  label: string;
  prev: number;
  current: number;
  diff: number;
  diffColor: TextColor;
  isBpi?: boolean;
  isGrowth: boolean;
}) => {
  const isTopBpi = !isGrowth && isBpi;
  return (
    <div
      className={cn(
        "flex items-center justify-end gap-1 font-mono leading-none",
        isGrowth || isTopBpi ? "h-6.5" : "h-5",
      )}
    >
      <Text
        className="w-6.25"
        variant="inherit"
        size="9px"
        weight="bold"
        color="subtle"
        align="left"
      >
        {label}
      </Text>
      {isGrowth ? (
        <>
          <Text className="w-11.25" variant="supporting" align="right">
            {isBpi ? prev.toFixed(2) : prev}
          </Text>
          <ChevronRight className="h-2 w-2 text-bpim-subtle" />
          <Text className="w-11.25" variant="muted-strong-small" align="right">
            {isBpi ? current.toFixed(2) : current}
          </Text>
          <Text
            as="span"
            variant="inherit"
            width="15"
            align="right"
            weight="bold"
            size={isBpi ? "lg" : "sm"}
            color={diffColor}
          >
            +{isBpi ? diff.toFixed(2) : diff}
          </Text>
        </>
      ) : (
        <Inline width="15" gap="none" align="baseline" justify="end">
          <Text
            as="span"
            variant="inherit"
            align="right"
            family="mono"
            size={isTopBpi ? "lg" : "xs"}
            weight={isTopBpi ? "black" : "bold"}
            color={isTopBpi ? diffColor : "text"}
          >
            {isBpi ? current.toFixed(2) : current}
          </Text>
        </Inline>
      )}
    </div>
  );
};

interface RankItemProps {
  item: BatchDetailItem;
  rank: number;
  type: "growth" | "top";
  onClick: () => void;
  isSharing?: boolean;
}

const RankItem = ({ item, rank, type, onClick, isSharing }: RankItemProps) => {
  const { t } = useTranslation();
  const isGrowth = type === "growth";
  const isNew = !item.previous;

  const getBpiColor = (val: number): TextColor => {
    if (isGrowth) {
      if (val >= 10) return "danger";
      if (val >= 5) return "warning";
      if (val >= 3) return "yellow-300";
      if (val >= 1) return "success";
      return "cyan-400";
    }
    if (val >= 100) return "pink-400";
    if (val >= 70) return "yellow-300";
    if (val >= 40) return "success";
    if (val >= 0) return "primary";
    return "muted";
  };

  const rankColor =
    rank === 1
      ? "yellow-400"
      : rank === 2
        ? "muted"
        : rank === 3
          ? "warning"
          : "subtle";

  const diffBpiColor = getBpiColor(isGrowth ? item.diff.bpi : item.current.bpi);
  const prevEx = isNew ? 0 : item.current.exScore - item.diff.exScore;
  const prevBpi = isNew ? -15 : item.current.bpi - item.diff.bpi;

  const rankDetail = !isGrowth
    ? getRankDetail(item.current.exScore, item.notes * 2)
    : null;

  if (isSharing) {
    const fullDiff = String(item.difficulty || "").toUpperCase();

    return (
      <div className="w-full border-b border-bpim-border bg-bpim-bg p-4">
        <Stack gap="md">
          <Inline gap="lg" align="baseline">
            <Text
              as="span"
              variant="inherit"
              family="mono"
              size="xl"
              weight="bold"
              leading="none"
              color={rankColor}
            >
              {rank}
            </Text>
            <Text
              as="span"
              variant="inherit"
              lineClamp={2}
              size="base"
              weight="bold"
              color="text"
            >
              {item.title}
            </Text>
          </Inline>

          <Inline gap="md" align="center">
            <Text variant="inherit" size="11px" weight="bold" color="muted">
              ☆{item.level}
            </Text>
            <Text
              variant="inherit"
              as="span"
              className={cn(
                "rounded-sm px-1.5 py-0.5 text-[9px] font-bold text-bpim-text uppercase",
                fullDiff === "LEGGENDARIA"
                  ? "bg-bpim-danger"
                  : fullDiff === "ANOTHER"
                    ? "bg-purple-600"
                    : "bg-bpim-primary",
              )}
            >
              {fullDiff}
            </Text>
            {isNew && (
              <Text
                paddingX="sm"
                paddingY="micro"
                className="rounded-sm bg-purple-600"
                variant="inherit"
                size="9px"
                weight="bold"
                color="text"
              >
                {t("logs.rank.newBadge")}
              </Text>
            )}
          </Inline>

          <Stack gap="sm" fullWidth marginTop="xs">
            <ShareDataRow
              label="EX"
              prev={prevEx}
              current={item.current.exScore}
              diff={item.diff.exScore}
              diffColor="primary"
            />
            <ShareDataRow
              label="BPI"
              prev={prevBpi}
              current={item.current.bpi}
              diff={item.diff.bpi}
              diffColor={diffBpiColor}
              isBpi
            />
          </Stack>
        </Stack>
      </div>
    );
  }

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onClick();
        }
      }}
      className={cn(
        "flex items-center justify-between gap-2 border-b border-bpim-border p-3 transition-colors cursor-pointer md:p-4",
        rank <= 3 ? "bg-bpim-card/50" : "bg-transparent",
        "hover:bg-bpim-overlay",
      )}
    >
      <Inline gap="lg" align="center" minWidth="0" grow>
        <div className="w-5 shrink-0 text-center">
          <Text
            as="span"
            variant="inherit"
            family="mono"
            size="lg"
            weight="bold"
            leading="none"
            color={rankColor}
          >
            {rank}
          </Text>
        </div>
        <Stack gap="none" minWidth="0">
          <Text variant="strong" leading="tight" truncate>
            {item.title}
          </Text>
          <Inline gap="sm" wrap align="center" marginTop="micro">
            <Text
              paddingX="xs"
              className="rounded-sm bg-bpim-surface-2"
              variant="inherit"
              size="9px"
              weight="bold"
              color="muted"
              transform="uppercase"
            >
              {String(item.difficulty || "").slice(0, 1)}
            </Text>
            <Text
              variant="inherit"
              size="10px"
              weight="bold"
              color="subtle"
              family="mono"
            >
              ☆{item.level}
            </Text>
            {!isGrowth && rankDetail && (
              <Text variant="caption" family="mono">
                {rankDetail.label === "MAX-"
                  ? `MAX - ${rankDetail.shortage}`
                  : `${rankDetail.label} + ${rankDetail.surplus}`}
              </Text>
            )}
            {isNew && (
              <Text
                paddingX="xs"
                paddingY="micro"
                className="rounded-sm bg-purple-600"
                variant="inherit"
                size="8px"
                weight="bold"
                color="white"
                leading="none"
              >
                NEW
              </Text>
            )}
          </Inline>
        </Stack>
      </Inline>

      <Stack gap="none" align="end" noShrink>
        <ScoreRow
          label="EX"
          prev={prevEx}
          current={item.current.exScore}
          diff={item.diff.exScore}
          diffColor="primary"
          isGrowth={isGrowth}
        />
        <ScoreRow
          label="BPI"
          prev={prevBpi}
          current={item.current.bpi}
          diff={item.diff.bpi}
          diffColor={diffBpiColor}
          isBpi
          isGrowth={isGrowth}
        />
      </Stack>
    </div>
  );
};

export default RankItem;
