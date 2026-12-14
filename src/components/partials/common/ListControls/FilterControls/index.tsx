"use client";

import { useState, ReactNode } from "react";
import { Pin, PinOff } from "lucide-react";
import SearchField from "@/components/ui/complex/filter/search-field";
import CheckboxChoices from "@/components/ui/complex/filter/checkbox-choices";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";
import FilterField from "@/components/ui/complex/filter/filter-field";
import SelectControl, { type SelectControlProps } from "@/components/ui/complex/filter/select-control";
import { cn } from "@/lib/utils";
import { useDebouncedSearch } from "@/hooks/common/useDebouncedSearch";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline } from "@/components/ui/complex/layout/layout";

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
  items: readonly T[];
  selected: readonly T[] | undefined;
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
  <FilterField label={label}>
    <CheckboxChoices
      options={items.map((value) => ({ value, label: getLabel ? getLabel(value) : value }))}
      selected={selected}
      onToggle={onToggle}
    />
  </FilterField>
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

export const FilterSelect = ({ className, ...props }: SelectControlProps) => (
  <SelectControl
    {...props}
    className={cn("!h-9 w-full py-0 text-xs", className)}
    itemClassName="p-2 text-xs"
  />
);
