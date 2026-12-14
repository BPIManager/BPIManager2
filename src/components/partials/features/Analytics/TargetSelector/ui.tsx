"use client";

import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ArenaClassBadge from "@/components/ui/complex/value/arena-class-badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Search, ChevronRight, Check } from "lucide-react";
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
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
  <Button
    variant="unstyled"
    onClick={onClick}
    className={cn(
      "",
      selected ? "shadow-[0_0_0_3px] shadow-bpim-primary/20" : "",
    )}
    display={"flex"}
    fullWidth={true}
    align={"center"}
    gap={"xl"}
    radius={"card"}
    borderWidth={2}
    padding={"xl"}
    textAlign={"left"}
    transition={"all"}
    transitionDuration={"normal"}
    borderColor={!selected ? "default" : selected ? "primary" : undefined}
    surface={!selected ? "base" : selected ? "base" : undefined}
    hoverBorderColor={!selected ? "primary-muted" : undefined}
  >
    <div
      className={cn(
        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
        selected
          ? "border-bpim-primary bg-bpim-primary/10"
          : "border-bpim-border bg-bpim-bg",
      )}
    >
      <Icon
        className={cn(
          "h-5 w-5",
          selected ? "text-bpim-primary" : "text-bpim-muted",
        )}
      />
    </div>
    <div className="flex-1 min-w-0">
      <Text as="p" variant="strong">
        {label}
      </Text>
      <Text as="p" variant="supporting" marginTop="micro">
        {description}
      </Text>
    </div>
    {hasNext ? (
      <ChevronRight className="h-4 w-4 shrink-0 text-bpim-muted" />
    ) : (
      selected && <Check className="h-4 w-4 shrink-0 text-bpim-primary" />
    )}
  </Button>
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
    <Stack gap="lg">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-bpim-muted" />
        <Input
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={t("analytics.searchRivals")}
          className="pl-9 bg-bpim-bg border-bpim-border text-bpim-text placeholder:text-bpim-muted focus-visible:ring-bpim-primary"
        />
      </div>

      <Stack maxHeight="72" paddingRight="xs" gap="md" scrollable>
        {isLoading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton
              key={i}
              className="h-16 w-full rounded-xl bg-bpim-surface"
            />
          ))
        ) : rivals.length === 0 ? (
          <Inline asChild align="center" justify="center">
            <Text className="h-24" as="div" variant="muted">
              {t("analytics.noRivalsFound")}
            </Text>
          </Inline>
        ) : (
          rivals.map((rival) => {
            const bpiStyle = getBpiColorStyle(rival.totalBpi ?? -15);
            return (
              <Button
                variant="unstyled"
                radius="control"
                key={rival.userId}
                onClick={() => onSelect(rival.userId, rival.userName)}
                borderSide="all"
                borderColor="default"
                surface="base"
                transition="all"
                hoverBackground="overlay-muted"
                hoverBorderColor="primary-muted"
                display="flex"
                align="center"
                gap="lg"
                padding="lg"
                textAlign="left"
              >
                <div
                  className="h-10 w-1 rounded-full shrink-0"
                  style={{ backgroundColor: bpiStyle.bg }}
                />
                <Avatar className="h-8 w-8 border border-bpim-border shrink-0">
                  <AvatarImage src={rival.profileImage ?? ""} />
                  <AvatarFallback>{rival.userName.slice(0, 2)}</AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <Text as="p" variant="strong" truncate>
                    {rival.userName}
                  </Text>
                  <Inline gap="md" align="center" marginTop="micro">
                    <ArenaClassBadge arenaClass={rival.arenaClass} size="sm" />
                    <Text variant="caption" family="mono">
                      {formatIIDXId(rival.iidxId || "")}
                    </Text>
                  </Inline>
                </div>
                <div className="text-right shrink-0">
                  <Text
                    variant="inherit"
                    size="9px"
                    weight="bold"
                    color="muted"
                    tracking="widest"
                    transform="uppercase"
                    display="block"
                  >
                    BPI
                  </Text>
                  <Text variant="strong" family="mono">
                    {rival.totalBpi?.toFixed(1) ?? "-15.0"}
                  </Text>
                </div>
                <ChevronRight className="h-4 w-4 text-bpim-muted shrink-0" />
              </Button>
            );
          })
        )}
      </Stack>
    </Stack>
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
  <Stack gap="md">
    {ARENA_RANKS.map((r) => (
      <Button
        variant="unstyled"
        key={r.id}
        onClick={() => onSelect(r.id)}
        className={cn(
          "",
          selected === r.id ? "shadow-[0_0_0_3px] shadow-bpim-primary/20" : "",
        )}
        display={"flex"}
        align={"center"}
        justify={"between"}
        radius={"card"}
        borderWidth={2}
        paddingX={"xl"}
        paddingY={"lg"}
        textAlign={"left"}
        transition={"all"}
        hoverScale={"micro"}
        borderColor={
          !(selected === r.id)
            ? "default"
            : selected === r.id
              ? "primary"
              : undefined
        }
        surface={
          !(selected === r.id) ? "base" : selected === r.id ? "base" : undefined
        }
        hoverBorderColor={!(selected === r.id) ? "primary-muted" : undefined}
      >
        <Text variant="strong">{r.label}</Text>
        <ChevronRight className="h-4 w-4 text-bpim-muted" />
      </Button>
    ))}
  </Stack>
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
    <Stack maxHeight="80" paddingRight="xs" gap="md" scrollable>
      {PAST_VERSIONS.length === 0 ? (
        <Inline asChild align="center" justify="center">
          <Text className="h-24" as="div" variant="muted">
            {t("analytics.noPastVersions")}
          </Text>
        </Inline>
      ) : (
        PAST_VERSIONS.map((v) => (
          <Button
            variant="unstyled"
            key={v.num}
            onClick={() => onSelect(v.num, v.title)}
            className={cn(
              "",
              selected === v.num
                ? "shadow-[0_0_0_3px] shadow-bpim-primary/20"
                : "",
            )}
            display={"flex"}
            align={"center"}
            justify={"between"}
            radius={"card"}
            borderWidth={2}
            paddingX={"xl"}
            paddingY={"lg"}
            textAlign={"left"}
            transition={"all"}
            hoverScale={"micro"}
            borderColor={
              !(selected === v.num)
                ? "default"
                : selected === v.num
                  ? "primary"
                  : undefined
            }
            surface={
              !(selected === v.num)
                ? "base"
                : selected === v.num
                  ? "base"
                  : undefined
            }
            hoverBorderColor={
              !(selected === v.num) ? "primary-muted" : undefined
            }
          >
            <div>
              <Text variant="strong">{v.title}</Text>
            </div>
            {selected === v.num && (
              <Check className="h-4 w-4 text-bpim-primary shrink-0" />
            )}
          </Button>
        ))
      )}
    </Stack>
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
  <Button
    variant="unstyled"
    onClick={onClick}
    disabled={disabled}
    className={cn(
      "",
      disabled && "cursor-not-allowed hover:scale-100",
      selected ? "shadow-[0_0_0_3px] shadow-bpim-primary/20" : "",
    )}
    display={"flex"}
    align={"center"}
    justify={"between"}
    radius={"card"}
    borderWidth={2}
    paddingX={"xl"}
    paddingY={"lg"}
    textAlign={"left"}
    transition={"all"}
    hoverScale={"micro"}
    pointerEvents={disabled ? "none" : undefined}
    borderColor={
      !selected
        ? "default"
        : selected
          ? "primary"
          : disabled
            ? "default"
            : undefined
    }
    opacity={disabled ? 40 : undefined}
    surface={!selected ? "base" : selected ? "base" : undefined}
    hoverBorderColor={!selected ? "primary-muted" : undefined}
  >
    <div>
      <Text variant="strong">{label}</Text>
      {sub && (
        <Text variant="caption" family="mono" marginStart="md">
          {sub}
        </Text>
      )}
    </div>
    {hasNext ? (
      <ChevronRight className="h-4 w-4 text-bpim-muted shrink-0" />
    ) : (
      selected && <Check className="h-4 w-4 text-bpim-primary shrink-0" />
    )}
  </Button>
);

export const TopRankerAreaStep = ({
  selected,
  onSelect,
}: {
  selected: number | null;
  onSelect: (areaId: number) => void;
}) => (
  <Stack maxHeight="80" paddingRight="xs" gap="md" scrollable>
    {TOP_RANKER_AREA_NAMES.map((name, areaId) => (
      <OptionButton
        key={areaId}
        label={name}
        selected={selected === areaId}
        hasNext
        onClick={() => onSelect(areaId)}
      />
    ))}
  </Stack>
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
    <Stack maxHeight="80" paddingRight="xs" gap="md" scrollable>
      {versions.map((v) => (
        <OptionButton
          key={v.num}
          label={v.title}
          selected={false}
          disabled={!!availableVersions && !availableVersions.includes(v.num)}
          onClick={() => onSelect(v.num)}
        />
      ))}
    </Stack>
  );
};
