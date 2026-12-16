import type { ReactNode } from "react";
import Link, { type LinkProps } from "next/link";
import { ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import CompactSongRow from "@/components/ui/complex/iidx/compact-song-row/compact-song-row";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { SongWithScore } from "@/types/songs/score";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";
import Surface from "@/components/ui/complex/layout/surface/surface";

export const PanelMessage = ({
  icon,
  children,
}: {
  icon?: ReactNode;
  children: ReactNode;
}) => (
  <Flex
    align="center"
    justify="center"
    gap={2}
    pad="xl"
    textStyle="lead"
    tone="muted"
  >
    {icon}
    {children}
  </Flex>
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
    <CompactSongRow
      title={row.title}
      difficulty={String(row.difficulty)}
      difficultyLevel={row.difficultyLevel}
      clearState={row.clearState}
      onClick={onClick}
      values={[
        { label: "EX", value: row.exScore },
        {
          label: t("dashboard.ranking.toBeat"),
          value: `${row.remaining}${t("dashboard.ranking.scoreUnit")}`,
          tone: "warning",
        },
      ]}
    />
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
    <Flex maxH={125} direction="col" overflowY="auto">
      <Surface
        position="sticky"
        top={0}
        z={20}
        padX="md"
        padY="sm"
        textStyle="label"
        tone="subtle"
        align="center"
        justify="between"
        gap={2}
        variant="listHeader"
      >
        <Text minW={0} truncate>
          {t("dashboard.ranking.savedTarget")}
          <Text ml={1} tone="default">
            {label}
          </Text>
        </Text>
        <TextLink asChild shrink={0} align="center" gap={0.5} tone="primary">
          <Link href={href}>
            {t("dashboard.ranking.openCompare")}
            <Box as={ChevronRight} h={3.5} w={3.5} />
          </Link>
        </TextLink>
      </Surface>
      {isLoading ? (
        <Flex direction="col" gap={2} pad="md">
          {[...Array(5)].map((_, i) => (
            <Box asChild key={i} h={10} w="full">
              <Skeleton />
            </Box>
          ))}
        </Flex>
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
    </Flex>
  );
};
