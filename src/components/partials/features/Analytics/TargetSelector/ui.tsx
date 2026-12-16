"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ArenaClassBadge from "@/components/ui/complex/iidx/arena-class-badge/arena-class-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ChevronRight, Check } from "lucide-react";
import type { RivalSummaryResult } from "@/types/social/rival";
import { getBpiColorStyle } from "@/constants/theme/bpiColor";
import { formatIIDXId } from "@/utils/common/formatIidxId";
import { useTranslation } from "@/hooks/common/useTranslation";
import {
  ARENA_RANKS,
  PAST_VERSIONS,
  type KindOption,
} from "@/hooks/analytics/useTargetSelector";
import { TOP_RANKER_AREA_NAMES } from "@/constants/iidx/topRankerAreas";
import SearchField from "@/components/ui/complex/form/search-field/search-field";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

// KindCard: 目標種別を選ぶボタン

interface KindCardProps {
  icon: React.ElementType;
  label: string;
  description: string;
  selected: boolean;
  /** 選択後にさらに次の選択肢が出る項目 */
  hasNext?: boolean;
  onClick: () => void;
}

export const KindCard = ({
  icon: Icon,
  label,
  description,
  selected,
  hasNext,
  onClick,
}: KindCardProps) => (
  <Flex
    as="button"
    onClick={onClick}
    w="full"
    align="center"
    gap={4}
    rounded="xl"
    border={2}
    p={4}
    textAlign="left"
    transition="all"
    duration={200}
    borderColor={selected ? "bpim-primary" : "bpim-border"}
    bg="bpim-surface"
    shadow={selected ? "[0_0_0_3px]" : undefined}
    shadowColor={selected ? "bpim-primary/20" : undefined}
    _hover={{ borderColor: selected ? undefined : "bpim-primary/50" }}
  >
    <Flex
      h={10}
      w={10}
      shrink={0}
      align="center"
      justify="center"
      rounded="lg"
      border
      borderColor={selected ? "bpim-primary" : "bpim-border"}
      bg={selected ? "bpim-primary/10" : "bpim-bg"}
    >
      <Box asChild h={5} w={5} color={selected ? "bpim-primary" : "bpim-muted"}>
        <Icon />
      </Box>
    </Flex>
    <Box flex={1} minW={0}>
      <Text as="p" fontWeight="bold" color="bpim-text" fontSize="sm">
        {label}
      </Text>
      <Text as="p" fontSize="xs" color="bpim-muted" mt={0.5}>
        {description}
      </Text>
    </Box>
    {hasNext ? (
      <Box as={ChevronRight} h={4} w={4} shrink={0} color="bpim-muted" />
    ) : (
      selected && <Box as={Check} h={4} w={4} shrink={0} color="bpim-primary" />
    )}
  </Flex>
);

// KindStep: 目標種別カードの一覧

export const KindStep = ({
  kindOptions,
  selectedKind,
  onKindClick,
}: {
  kindOptions: KindOption[];
  selectedKind: string | null;
  onKindClick: (opt: KindOption) => void;
}) => (
  <>
    {kindOptions.map((opt) => (
      <KindCard
        key={opt.kind}
        icon={opt.icon}
        label={opt.label}
        description={opt.description}
        selected={selectedKind === opt.kind}
        hasNext={opt.nextStep !== "kind"}
        onClick={() => onKindClick(opt)}
      />
    ))}
  </>
);

// RivalPickList: ライバル検索の一覧

export const RivalPickList = ({
  rivals,
  isLoading,
  search,
  onSearchChange,
  onSelect,
}: {
  rivals: RivalSummaryResult[];
  isLoading: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  onSelect: (userId: string, name: string) => void;
}) => {
  const { t } = useTranslation();

  return (
    <Flex direction="col" gap={3}>
      <SearchField
        value={search}
        onChange={onSearchChange}
        label={t("analytics.searchRivals")}
      />

      <Flex maxH={72} direction="col" gap={2} overflowY="auto" pr={1}>
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Box asChild key={i} h={16} w="full" rounded="xl" bg="bpim-surface">
              <Skeleton />
            </Box>
          ))
        ) : rivals.length === 0 ? (
          <Flex
            h={24}
            align="center"
            justify="center"
            fontSize="sm"
            color="bpim-muted"
          >
            {t("analytics.noRivalsFound")}
          </Flex>
        ) : (
          rivals.map((rival) => {
            const bpiStyle = getBpiColorStyle(rival.totalBpi ?? -15);
            return (
              <Flex
                as="button"
                key={rival.userId}
                onClick={() => onSelect(rival.userId, rival.userName)}
                align="center"
                gap={3}
                rounded="xl"
                border
                borderColor="bpim-border"
                bg="bpim-surface"
                p={3}
                textAlign="left"
                transition="all"
                _hover={{
                  bg: "bpim-overlay/50",
                  borderColor: "bpim-primary/50",
                }}
              >
                <Box
                  h={10}
                  w={1}
                  rounded="full"
                  shrink={0}
                  style={{ backgroundColor: bpiStyle.bg }}
                />
                <Box
                  asChild
                  h={8}
                  w={8}
                  border
                  borderColor="bpim-border"
                  shrink={0}
                >
                  <Avatar>
                    <AvatarImage src={rival.profileImage ?? ""} />
                    <AvatarFallback>
                      {rival.userName.slice(0, 2)}
                    </AvatarFallback>
                  </Avatar>
                </Box>
                <Box flex={1} minW={0}>
                  <Text
                    as="p"
                    fontWeight="bold"
                    fontSize="sm"
                    color="bpim-text"
                    truncate
                  >
                    {rival.userName}
                  </Text>
                  <Flex align="center" gap={2} mt={0.5}>
                    <ArenaClassBadge arenaClass={rival.arenaClass} size="sm" />
                    <Text fontFamily="mono" fontSize="2xs" color="bpim-muted">
                      {formatIIDXId(rival.iidxId || "")}
                    </Text>
                  </Flex>
                </Box>
                <Box textAlign="right" shrink={0}>
                  <Text
                    display="block"
                    fontSize="2xs"
                    fontWeight="bold"
                    color="bpim-muted"
                  >
                    BPI
                  </Text>
                  <Text
                    fontFamily="mono"
                    fontSize="sm"
                    fontWeight="bold"
                    color="bpim-text"
                  >
                    {rival.totalBpi?.toFixed(1) ?? "-15.0"}
                  </Text>
                </Box>
                <Box
                  as={ChevronRight}
                  h={4}
                  w={4}
                  color="bpim-muted"
                  shrink={0}
                />
              </Flex>
            );
          })
        )}
      </Flex>
    </Flex>
  );
};

// ArenaRankStep: アリーナランクの選択

export const ArenaRankStep = ({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (rank: string) => void;
}) => (
  <Flex direction="col" gap={2}>
    {ARENA_RANKS.map((r) => (
      <Flex
        as="button"
        key={r.id}
        onClick={() => onSelect(r.id)}
        align="center"
        justify="between"
        rounded="xl"
        border={2}
        px={4}
        py={3}
        textAlign="left"
        transition="all"
        borderColor={selected === r.id ? "bpim-primary" : "bpim-border"}
        bg="bpim-surface"
        shadow={selected === r.id ? "[0_0_0_3px]" : undefined}
        shadowColor={selected === r.id ? "bpim-primary/20" : undefined}
        _hover={{
          scale: "[1.01]",
          borderColor: selected === r.id ? undefined : "bpim-primary/50",
        }}
      >
        <Text fontWeight="bold" fontSize="sm" color="bpim-text">
          {r.label}
        </Text>
        <Box as={ChevronRight} h={4} w={4} color="bpim-muted" />
      </Flex>
    ))}
  </Flex>
);

// SelfVersionPickStep: 過去バージョンの選択

export const SelfVersionPickStep = ({
  selected,
  onSelect,
}: {
  selected: string;
  onSelect: (version: string, label: string) => void;
}) => {
  const { t } = useTranslation();
  return (
    <Flex maxH={80} direction="col" gap={2} overflowY="auto" pr={1}>
      {PAST_VERSIONS.length === 0 ? (
        <Flex
          h={24}
          align="center"
          justify="center"
          fontSize="sm"
          color="bpim-muted"
        >
          {t("analytics.noPastVersions")}
        </Flex>
      ) : (
        PAST_VERSIONS.map((v) => (
          <Flex
            as="button"
            key={v.num}
            onClick={() => onSelect(v.num, v.title)}
            align="center"
            justify="between"
            rounded="xl"
            border={2}
            px={4}
            py={3}
            textAlign="left"
            transition="all"
            borderColor={selected === v.num ? "bpim-primary" : "bpim-border"}
            bg="bpim-surface"
            shadow={selected === v.num ? "[0_0_0_3px]" : undefined}
            shadowColor={selected === v.num ? "bpim-primary/20" : undefined}
            _hover={{
              scale: "[1.01]",
              borderColor: selected === v.num ? undefined : "bpim-primary/50",
            }}
          >
            <div>
              <Text fontWeight="bold" fontSize="sm" color="bpim-text">
                {v.title}
              </Text>
            </div>
            {selected === v.num && (
              <Box as={Check} h={4} w={4} color="bpim-primary" shrink={0} />
            )}
          </Flex>
        ))
      )}
    </Flex>
  );
};

// TopRankerVersionStep / TopRankerAreaStep: 県別1位の比較先（バージョン→エリア）

const OptionButton = ({
  label,
  sub,
  selected,
  hasNext,
  disabled,
  onClick,
}: {
  label: string;
  sub?: string;
  selected: boolean;
  hasNext?: boolean;
  disabled?: boolean;
  onClick: () => void;
}) => (
  <Flex
    as="button"
    onClick={onClick}
    disabled={disabled}
    align="center"
    justify="between"
    rounded="xl"
    border={2}
    px={4}
    py={3}
    textAlign="left"
    transition="all"
    pointerEvents={disabled ? "none" : undefined}
    cursor={disabled ? "not-allowed" : undefined}
    borderColor={selected ? "bpim-primary" : "bpim-border"}
    opacity={disabled ? 40 : undefined}
    bg="bpim-surface"
    shadow={selected ? "[0_0_0_3px]" : undefined}
    shadowColor={selected ? "bpim-primary/20" : undefined}
    _hover={{
      scale: disabled ? 100 : "[1.01]",
      borderColor: selected ? undefined : "bpim-primary/50",
    }}
  >
    <div>
      <Text fontWeight="bold" fontSize="sm" color="bpim-text">
        {label}
      </Text>
      {sub && (
        <Text ml={2} fontSize="2xs" fontFamily="mono" color="bpim-muted">
          {sub}
        </Text>
      )}
    </div>
    {hasNext ? (
      <Box as={ChevronRight} h={4} w={4} color="bpim-muted" shrink={0} />
    ) : (
      selected && <Box as={Check} h={4} w={4} color="bpim-primary" shrink={0} />
    )}
  </Flex>
);

export const TopRankerAreaStep = ({
  selected,
  onSelect,
}: {
  selected: number | null;
  onSelect: (areaId: number) => void;
}) => (
  <Flex maxH={80} direction="col" gap={2} overflowY="auto" pr={1}>
    {TOP_RANKER_AREA_NAMES.map((name, areaId) => (
      <OptionButton
        key={areaId}
        label={name}
        selected={selected === areaId}
        hasNext
        onClick={() => onSelect(areaId)}
      />
    ))}
  </Flex>
);

// VersionPickStep: 比較先データのバージョン選択

export const VersionPickStep = ({
  versions,
  availableVersions,
  onSelect,
}: {
  versions: { num: string; title: string }[];
  /** 指定時は、ここに含まれないバージョンをグレーアウトして選択不可にする（読み込み中は undefined） */
  availableVersions?: string[];
  onSelect: (version: string) => void;
}) => {
  return (
    <Flex maxH={80} direction="col" gap={2} overflowY="auto" pr={1}>
      {versions.map((v) => (
        <OptionButton
          key={v.num}
          label={v.title}
          selected={false}
          disabled={!!availableVersions && !availableVersions.includes(v.num)}
          onClick={() => onSelect(v.num)}
        />
      ))}
    </Flex>
  );
};
