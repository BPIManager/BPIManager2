import type { ReactNode } from "react";
import Link, { type LinkProps } from "next/link";
import { ChevronRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { DIFF_COLORS as diffColors } from "@/constants/theme/difficultyColors";
import { getLampClass } from "@/components/partials/common/Table/ui";
import { useTranslation } from "@/hooks/common/useTranslation";
import { clickableProps } from "@/utils/common/clickableProps";
import type { SongWithScore } from "@/types/songs/score";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    p={6}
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
    <Flex
      {...clickableProps(onClick)}
      group
      position="relative"
      cursor="pointer"
      align="center"
      justify="between"
      gap={3}
      borderB
      borderColor="bpim-border"
      p={3}
      pl={4}
      transition="colors"
      duration={200}
      _hover={{ bg: "bpim-overlay/50" }}
    >
      <Box
        position="absolute"
        insetY={0}
        left={0}
        z={10}
        w={1}
        className={getLampClass(row.clearState)}
      />
      <Flex minW={0} direction="col" gap={0.5}>
        <Text truncate textStyle="heading" tone="default">
          {row.title}
        </Text>
        <Flex align="center" gap={1.5}>
          <Flex
            asChild
            h={3.5}
            align="center"
            rounded="sm"
            borderStyle="none"
            px={1}
            textStyle="caption"
            tone="onAccent"
            bg={!diffColors[row.difficulty] ? "bpim-surface-2" : undefined}
          >
            <Badge className={diffColors[row.difficulty]}>
              {String(row.difficulty).charAt(0).toUpperCase()}
            </Badge>
          </Flex>
          <Text textStyle="label" tone="muted">
            ☆{row.difficultyLevel}
          </Text>
        </Flex>
      </Flex>
      <Flex shrink={0} align="center" gap={4} numeric>
        <Flex direction="col" align="end">
          <Text textStyle="label" tone="subtle">
            EX
          </Text>
          <Text textStyle="heading" tone="default">
            {row.exScore}
          </Text>
        </Flex>
        <Flex direction="col" align="end">
          <Text textStyle="label" tone="warning">
            {t("dashboard.ranking.toBeat")}
          </Text>
          <Text textStyle="heading" tone="warning">
            {row.remaining}
            {t("dashboard.ranking.scoreUnit")}
          </Text>
        </Flex>
      </Flex>
    </Flex>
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
      <Flex
        position="sticky"
        top={0}
        z={20}
        borderB
        borderColor="bpim-border"
        backdropBlur="sm"
        px={3}
        py={1.5}
        textStyle="label"
        tone="subtle"
        align="center"
        justify="between"
        gap={2}
      >
        <Text minW={0} truncate>
          {t("dashboard.ranking.savedTarget")}
          <Text ml={1} tone="default">
            {label}
          </Text>
        </Text>
        <Flex
          asChild
          shrink={0}
          align="center"
          gap={0.5}
          tone="primary"
          _hover={{ underline: true }}
        >
          <Link href={href}>
            {t("dashboard.ranking.openCompare")}
            <Box as={ChevronRight} h={3.5} w={3.5} />
          </Link>
        </Flex>
      </Flex>
      {isLoading ? (
        <Flex direction="col" gap={2} p={3}>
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
