"use client";

import { useState } from "react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { ALL_RADAR_CATEGORIES, RADAR_COLORS } from "@/constants/iidx/radars";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { RadarFilterKey, RadarFilterRange } from "@/types/users/list";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const RADAR_KEY_BY_CATEGORY: Record<string, RadarFilterKey> = {
  NOTES: "notes",
  CHORD: "chord",
  PEAK: "peak",
  CHARGE: "charge",
  SCRATCH: "scratch",
  SOFLAN: "soflan",
};

export type RangeFilters = Partial<Record<RadarFilterKey, RadarFilterRange>>;

const EMPTY_FILTERS: RangeFilters = {};

interface RangeRowProps {
  label: string;
  color?: string;
  range: RadarFilterRange | undefined;
  onChange: (range: RadarFilterRange) => void;
}

const RangeRow = ({ label, color, range, onChange }: RangeRowProps) => (
  <Flex align="center" gap={3}>
    <Box asChild w={20} shrink={0} fontSize="xs" fontWeight="bold">
      <Label style={color ? { color } : undefined}>{label}</Label>
    </Box>
    <Box asChild h={9} borderColor="bpim-border" bg="bpim-surface-2/60">
      <Input
        placeholder="Min"
        type="number"
        value={range?.min ?? ""}
        onChange={(e) =>
          onChange({
            ...range,
            min: e.target.value ? Number(e.target.value) : undefined,
          })
        }
      />
    </Box>
    <Text color="bpim-subtle">~</Text>
    <Box asChild h={9} borderColor="bpim-border" bg="bpim-surface-2/60">
      <Input
        placeholder="Max"
        type="number"
        value={range?.max ?? ""}
        onChange={(e) =>
          onChange({
            ...range,
            max: e.target.value ? Number(e.target.value) : undefined,
          })
        }
      />
    </Box>
  </Flex>
);

interface RangeFilterModalBodyProps {
  initialFilters: RangeFilters;
  onApply: (filters: RangeFilters) => void;
  onClose: () => void;
}

const RangeFilterModalBody = ({
  initialFilters,
  onApply,
  onClose,
}: RangeFilterModalBodyProps) => {
  const { t } = useTranslation();
  const [local, setLocal] = useState<RangeFilters>(initialFilters);

  const setRange = (key: RadarFilterKey, range: RadarFilterRange) => {
    setLocal((prev) => ({ ...prev, [key]: range }));
  };

  return (
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("rivals.rangeFilter.title")}
      description={t("rivals.rangeFilter.desc")}
      footer={
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocal(EMPTY_FILTERS)}
          >
            {t("filter.reset")}
          </Button>
          <Button size="sm" onClick={() => onApply(local)}>
            {t("filter.apply")}
          </Button>
        </>
      }
    >
      <Flex direction="col" gap={3}>
        <RangeRow
          label={t("rivals.rangeFilter.totalBpi")}
          range={local.totalBpi}
          onChange={(range) => setRange("totalBpi", range)}
        />
        <Box asChild bg="bpim-surface-2/60">
          <Separator />
        </Box>
        {ALL_RADAR_CATEGORIES.map((cat) => {
          const key = RADAR_KEY_BY_CATEGORY[cat];
          return (
            <RangeRow
              key={cat}
              label={cat}
              color={RADAR_COLORS[cat]}
              range={local[key]}
              onChange={(range) => setRange(key, range)}
            />
          );
        })}
      </Flex>
    </ResponsiveSheet>
  );
};

interface RangeFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  filters: RangeFilters;
  onFiltersChange: (filters: RangeFilters) => void;
}

const RangeFilterModal = ({
  isOpen,
  onClose,
  filters,
  onFiltersChange,
}: RangeFilterModalProps) => {
  if (!isOpen) return null;
  return (
    <RangeFilterModalBody
      key={JSON.stringify(filters)}
      initialFilters={filters}
      onClose={onClose}
      onApply={(next) => {
        onFiltersChange(next);
        onClose();
      }}
    />
  );
};

export default RangeFilterModal;
