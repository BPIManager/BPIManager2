"use client";

import { useState, ReactNode } from "react";
import { Pin, PinOff } from "lucide-react";
import SearchField from "@/components/ui/complex/filter/search-field";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useDebouncedSearch } from "@/hooks/common/useDebouncedSearch";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <SearchField
      label={placeholder ?? t("filter.searchPlaceholder")}
      placeholder={placeholder ?? t("filter.searchPlaceholder")}
      className="flex-1"
      inputClassName="bg-bpim-surface-2/60 focus-visible:ring-gray-500"
      value={localSearch}
      onChange={setLocalSearch}
      pending={isTyping}
    />
  );
};

interface FilterCheckboxGroupProps<T> {
  label: string;
  items: T[];
  selected: T[] | undefined;
  onToggle: (item: T) => void;
  getLabel?: (item: T) => string | number;
}

export const FilterCheckboxGroup = <T extends string | number>({
  label,
  items,
  selected,
  onToggle,
  getLabel,
}: FilterCheckboxGroupProps<T>) => (
  <Stack gap="sm">
    <Text variant="eyebrow">{label}</Text>
    <Inline gap="xl" wrap align="center">
      {items.map((item) => {
        const id = `filter-${label}-${item}`;
        return (
          <Inline key={String(item)} gap="md" align="center">
            <Checkbox
              id={id}
              checked={selected?.includes(item)}
              onCheckedChange={() => onToggle(item)}
              className="h-4 w-4 border-bpim-border data-[state=checked]:bg-bpim-primary"
            />
            <Text
              as="label"
              htmlFor={id}
              cursor="pointer"
              selectNone
              size="xs"
              weight="bold"
              color="text"
            >
              {getLabel ? getLabel(item) : item}
            </Text>
          </Inline>
        );
      })}
    </Inline>
  </Stack>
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
    <Button
      variant="ghost"
      size="icon"
      height={"8"}
      width={"8"}
      transition={"colors"}
      foreground={!isSticky ? "muted" : isSticky ? "primary" : undefined}
      background={isSticky ? "primary-soft" : undefined}
      hoverForeground={!isSticky ? "text" : undefined}
      hoverBackground={!isSticky ? "overlay-muted" : undefined}
      aria-label={isSticky ? t("common.sticky.unpin") : t("common.sticky.pin")}
      aria-pressed={isSticky}
      onClick={() => onToggle(!isSticky)}
    >
      {isSticky ? <Pin size={14} /> : <PinOff size={14} />}
    </Button>
  );
};

export const FilterBarContainer = ({
  totalCount,
  children,
}: {
  totalCount: number;
  children: ReactNode;
}) => {
  const { t } = useTranslation();
  const [isSticky, setIsSticky] = useState(true);
  return (
    <div
      className={cn(
        "px-4 pt-4 pb-2 border-b border-bpim-border transition-all duration-200 w-full",
        isSticky ? "sticky top-0 z-50 bg-bpim-bg" : "relative bg-bpim-bg",
      )}
    >
      {children}
      <Inline
        height="6"
        gap="none"
        align="center"
        justify="between"
        marginTop="md"
      >
        <Text variant="strong-small" leading="none">
          {totalCount.toLocaleString()}
          {t("filter.songUnit")}
        </Text>
        <FilterStickyToggle isSticky={isSticky} onToggle={setIsSticky} />
      </Inline>
    </div>
  );
};

interface FilterSelectProps {
  value: string;
  onValueChange: (value: string) => void;
  options: { label: string; value: string; disabled?: boolean }[];
  placeholder?: string;
  className?: string;
}

export const FilterSelect = ({
  value,
  onValueChange,
  options,
  placeholder,
  className,
}: FilterSelectProps) => {
  return (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger
        className={cn(
          "!h-9 text-xs w-full border-bpim-border bg-bpim-surface-2/60 py-0",
          className,
        )}
      >
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent className="border-bpim-border text-bpim-text">
        {options.map((opt) => (
          <SelectItem
            key={opt.value}
            value={opt.value}
            className="text-xs p-2"
            disabled={opt.disabled}
          >
            {opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
