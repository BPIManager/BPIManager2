import type { ReactNode } from "react";
import Link, { type LinkProps } from "next/link";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { getLampClass } from "@/components/partials/common/Table/ui";
import { useTranslation } from "@/hooks/common/useTranslation";
import { clickableProps } from "@/utils/common/clickableProps";
import { cn } from "@/lib/utils";
import type { SongWithScore } from "@/types/songs/score";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

export const PanelMessage = ({
  icon,
  children,
}: {
  icon?: ReactNode;
  children: ReactNode;
}) => (
  <Inline asChild align="center" justify="center" gap="md" padding="3xl">
    <Text as="div" variant="muted">
      {icon}
      {children}
    </Text>
  </Inline>
);

type Row = SongWithScore & { remaining: number };

const SavedComparisonRow = ({
  row,
  onClick,
}: {
  row: Row;
  onClick: () => void;
}) => {
  const { t } = useTranslation();
  return (
    <div
      {...clickableProps(onClick)}
      className={cn(
        "group relative flex cursor-pointer items-center justify-between gap-3 border-b border-bpim-border p-3 pl-4 transition-colors duration-200",
        "hover:bg-bpim-overlay/50",
      )}
    >
      <div
        className={cn(
          "absolute inset-y-0 left-0 z-10 w-1",
          getLampClass(row.clearState),
        )}
      />
      <Stack gap="micro" minWidth="0">
        <Text variant="strong" tracking="tight" truncate>
          {row.title}
        </Text>
        <Inline gap="sm" align="center">
          <Badge
            className={cn(
              "flex h-3.5 items-center rounded-sm border-none px-1 text-[9px] text-white",
              diffColors[row.difficulty] || "bg-bpim-surface-2",
            )}
          >
            {String(row.difficulty).charAt(0).toUpperCase()}
          </Badge>
          <Text variant="inherit" size="10px" weight="bold" color="muted">
            ☆{row.difficultyLevel}
          </Text>
        </Inline>
      </Stack>
      <Inline textFamily="mono" gap="xl" align="center" noShrink>
        <Stack gap="none" align="end">
          <Text
            variant="inherit"
            size="9px"
            weight="bold"
            color="subtle"
            leading="none"
          >
            EX
          </Text>
          <Text variant="strong" leading="tight">
            {row.exScore}
          </Text>
        </Stack>
        <Stack gap="none" align="end">
          <Text
            variant="inherit"
            size="9px"
            weight="bold"
            color="warning"
            leading="none"
          >
            {t("dashboard.ranking.toBeat")}
          </Text>
          <Text
            variant="inherit"
            size="sm"
            weight="bold"
            color="warning"
            leading="tight"
          >
            {row.remaining}
            {t("dashboard.ranking.scoreUnit")}
          </Text>
        </Stack>
      </Inline>
    </div>
  );
};

export const SavedComparisonList = ({
  label,
  href,
  rows,
  isLoading,
  isError,
  onSelect,
}: {
  label: string;
  href: LinkProps["href"];
  rows: Row[];
  isLoading: boolean;
  isError: boolean;
  onSelect: (song: SongWithScore) => void;
}) => {
  const { t } = useTranslation();
  return (
    <Stack
      maxHeight="125"
      scrollbar="thin"
      scrollbarThumb="white-soft"
      scrollbarTrack="transparent"
      gap="none"
      scrollable
    >
      <Inline
        position="sticky"
        borderSide="bottom"
        textSize="10px"
        top="0"
        zIndex="20"
        background="surface-1-faint"
        backdropBlur="sm"
        textWeight="bold"
        foreground="subtle"
        gap="md"
        align="center"
        justify="between"
        border="default"
        paddingX="lg"
        paddingY="sm"
      >
        <Text as="span" variant="inherit" minWidth="0" truncate>
          {t("dashboard.ranking.savedTarget")}
          <Text variant="inherit" color="text" marginStart="xs">
            {label}
          </Text>
        </Text>
        <Link
          href={href}
          className="flex shrink-0 items-center gap-0.5 text-bpim-primary hover:underline"
        >
          {t("dashboard.ranking.openCompare")}
          <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </Inline>
      {isLoading ? (
        <Stack gap="md" padding="lg">
          {[...Array(5)].map((_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </Stack>
      ) : isError ? (
        <PanelMessage>{t("analytics.saved.toastError")}</PanelMessage>
      ) : rows.length === 0 ? (
        <PanelMessage>{t("dashboard.ranking.noSongs")}</PanelMessage>
      ) : (
        rows.map((row) => (
          <SavedComparisonRow
            key={`${row.songId}-${row.difficulty}`}
            row={row}
            onClick={() => onSelect(row)}
          />
        ))
      )}
    </Stack>
  );
};
