"use client";

import { useState, ReactNode } from "react";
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
    <Box position="relative" flex={1} h={9}>
      <Box
        position="absolute"
        left={3}
        top="1/2"
        translateY="-1/2"
        color="bpim-muted"
        pointerEvents="none"
      >
        <Search size={16} />
      </Box>
      <Box
        asChild
        h={9}
        pl={10}
        pr={10}
        borderColor="bpim-border"
        bg="bpim-surface-2/60"
        fontSize={{ base: "base", md: "xs" }}
        _placeholder={{ fontSize: "xs" }}
        _focusVisible={{ ringColor: "gray-500" }}
      >
        <Input
          placeholder={placeholder ?? t("filter.searchPlaceholder")}
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
        />
      </Box>
      {isTyping && (
        <Box position="absolute" right={3} top="1/2" translateY="-1/2">
          <Box asChild color="bpim-text">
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
}

export const FilterCheckboxGroup = <T extends string | number>({
  label,
  items,
  selected,
  onToggle,
  getLabel,
}: FilterCheckboxGroupProps<T>) => (
  <Flex direction="col" gap={1.5}>
    <Text fontSize="2xs" fontWeight="bold" color="bpim-muted">
      {label}
    </Text>
    <Flex direction="row" wrap="wrap" align="center" gap={4}>
      {items.map((item) => {
        const id = `filter-${label}-${item}`;
        return (
          <Flex key={String(item)} align="center" gap={2}>
            <Box
              asChild
              h={4}
              w={4}
              borderColor="bpim-border"
              _checked={{ bg: "bpim-primary" }}
            >
              <Checkbox
                id={id}
                checked={selected?.includes(item)}
                onCheckedChange={() => onToggle(item)}
              />
            </Box>
            <Box
              asChild
              fontSize="xs"
              fontWeight="bold"
              color="bpim-text"
              cursor="pointer"
              select="none"
            >
              <Label htmlFor={id}>{getLabel ? getLabel(item) : item}</Label>
            </Box>
          </Flex>
        );
      })}
    </Flex>
  </Flex>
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
    <Box
      asChild
      h={8}
      w={8}
      rounded="md"
      transition="colors"
      color={isSticky ? "bpim-primary" : "bpim-muted"}
      bg={isSticky ? "bpim-primary/10" : undefined}
      _hover={{
        color: isSticky ? undefined : "bpim-text",
        bg: isSticky ? undefined : "bpim-overlay/50",
      }}
    >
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
}: {
  totalCount: number;
  children: ReactNode;
}) => {
  const { t } = useTranslation();
  const [isSticky, setIsSticky] = useState(true);
  return (
    <Box
      px={4}
      pt={4}
      pb={2}
      borderB
      borderColor="bpim-border"
      transition="all"
      duration={200}
      w="full"
      position={isSticky ? "sticky" : "relative"}
      top={isSticky ? 0 : undefined}
      z={isSticky ? 50 : undefined}
      bg="bpim-bg"
    >
      {children}
      <Flex align="center" justify="between" h={6} mt={2}>
        <Text fontSize="xs" fontWeight="bold" color="bpim-text" leading="none">
          {totalCount.toLocaleString()}
          {t("filter.songUnit")}
        </Text>
        <FilterStickyToggle isSticky={isSticky} onToggle={setIsSticky} />
      </Flex>
    </Box>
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
      <Box
        asChild
        fontSize="xs"
        w="full"
        borderColor="bpim-border"
        bg="bpim-surface-2/60"
        py={0}
      >
        <SelectTrigger size="lg" className={className}>
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
      </Box>
      <Box asChild borderColor="bpim-border" color="bpim-text">
        <SelectContent>
          {options.map((opt) => (
            <Box asChild key={opt.value} fontSize="xs" p={2}>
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
