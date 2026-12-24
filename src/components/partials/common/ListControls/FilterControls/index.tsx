"use client";

import { useId, useState, ReactNode } from "react";
import { Search, Pin, PinOff } from "lucide-react";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebouncedSearch } from "@/hooks/common/useDebouncedSearch";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";
import Surface from "@/components/ui/complex/layout/surface/surface";

export const FilterSearchInput = ({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}) => {
  const { t } = useTranslation();
  const { localSearch, setLocalSearch, isTyping } = useDebouncedSearch(
    value,
    onChange,
  );

  return (
    <Box position="relative" flex={1} minW={0} h={9}>
      <Box
        position="absolute"
        left={3}
        top="1/2"
        translateY="-1/2"
        tone="muted"
        pointerEvents="none"
      >
        <Search size={16} />
      </Box>
      <Box asChild h={9} padX="2xl" textStyle="lead">
        <Input
          placeholder={placeholder ?? t("filter.searchPlaceholder")}
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
        />
      </Box>
      {isTyping && (
        <Box position="absolute" right={3} top="1/2" translateY="-1/2">
          <Box asChild tone="default">
            <LoadingSpinner size="sm" />
          </Box>
        </Box>
      )}
    </Box>
  );
};

interface FilterCheckboxGroupProps<T> {
  label: string;
  items: T[];
  selected: T[] | undefined;
  onToggle: (item: T) => void;
  getLabel?: (item: T) => string | number;
  /** ほかの項目と同じ行に並べ、見出しは広い画面でだけ前に添える（チェックの当たり判定が左右 12px 広いため、間隔はこれより詰めない） */
  inline?: boolean;
}

export const FilterCheckboxGroup = <T extends string | number>({
  label,
  items,
  selected,
  onToggle,
  getLabel,
  inline = false,
}: FilterCheckboxGroupProps<T>) => {
  const groupId = useId();
  const boxes = (
    <Flex
      role="group"
      aria-label={label}
      wrap={inline ? undefined : "wrap"}
      align="center"
      gap={inline ? 3 : 4}
    >
      {inline && (
        <Text
          aria-hidden
          display={{ base: "hidden", lg: "inline" }}
          textStyle="label"
          tone="muted"
          whitespace="nowrap"
        >
          {label}
        </Text>
      )}
      {items.map((item) => {
        const id = `${groupId}-${item}`;
        return (
          <Flex key={String(item)} align="center" gap={inline ? 1 : 2}>
            <Box asChild h={4} w={4}>
              <Checkbox
                id={id}
                checked={selected?.includes(item)}
                onCheckedChange={() => onToggle(item)}
              />
            </Box>
            <Box
              asChild
              textStyle="bodyStrong"
              tone="default"
              cursor="pointer"
              select="none"
            >
              <Label htmlFor={id}>{getLabel ? getLabel(item) : item}</Label>
            </Box>
          </Flex>
        );
      })}
    </Flex>
  );
  return inline ? boxes : <FilterField label={label}>{boxes}</FilterField>;
};

/** 1 行に並べた FilterCheckboxGroup の境目に置く縦線 */
export const FilterDivider = () => (
  <Box aria-hidden rule="left" h={4} shrink={0} />
);

export const FilterStickyToggle = ({
  isSticky,
  onToggle,
}: {
  isSticky: boolean;
  onToggle: (val: boolean) => void;
}) => {
  const { t } = useTranslation();
  return (
    <Box asChild tone="muted">
      <Button
        variant="ghost"
        size="icon"
        aria-label={
          isSticky ? t("common.sticky.unpin") : t("common.sticky.pin")
        }
        aria-pressed={isSticky}
        onClick={() => onToggle(!isSticky)}
      >
        {isSticky ? <Pin size={14} /> : <PinOff size={14} />}
      </Button>
    </Box>
  );
};

export const FilterBarContainer = ({
  totalCount,
  children,
  toggles,
}: {
  totalCount: number;
  children: ReactNode;
  /** 件数と同じ行に並べる、レベル・難易度等の入り切り */
  toggles?: ReactNode;
}) => {
  const { t } = useTranslation();
  const [isSticky, setIsSticky] = useState(true);
  return (
    <Surface
      variant="toolbar"
      display="flex"
      direction="col"
      gap={2}
      padX="md"
      padT="md"
      padB="sm"
      w="full"
      position={isSticky ? "sticky" : "relative"}
      top={isSticky ? 0 : undefined}
      z={isSticky ? 50 : undefined}
    >
      {children}
      <Flex align="center" justify="between" gap={2}>
        <Flex minW={0} flex={1}>
          {toggles}
        </Flex>
        <Flex shrink={0} align="center" gap={1}>
          <Text textStyle="title" numeric tone="default">
            {totalCount}
          </Text>
          <Text textStyle="label" tone="muted">
            {t("filter.songUnit")}
          </Text>
          <FilterStickyToggle isSticky={isSticky} onToggle={setIsSticky} />
        </Flex>
      </Flex>
    </Surface>
  );
};

interface FilterSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: { label: string; value: string; disabled?: boolean }[];
  placeholder?: string;
  /** 読み上げ名 */
  label?: string;
  className?: string;
}

export const FilterSelect = ({
  value,
  onValueChange,
  options,
  placeholder,
  label,
  className,
}: FilterSelectProps) => {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <Box asChild textStyle="body" w="full">
        <SelectTrigger size="lg" aria-label={label} className={className}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
      </Box>
      <Box asChild tone="default">
        <SelectContent>
          {options.map((opt) => (
            <Box asChild key={opt.value} textStyle="body" pad="sm">
              <SelectItem value={opt.value} disabled={opt.disabled}>
                {opt.label}
              </SelectItem>
            </Box>
          ))}
        </SelectContent>
      </Box>
    </Select>
  );
};
