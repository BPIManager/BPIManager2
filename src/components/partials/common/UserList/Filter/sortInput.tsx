"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  SelectSeparator,
} from "@/components/ui/select";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";

const SortSelector = ({
  sort,
  order,
  onChange,
}: {
  sort: string;
  order: string;
  onChange: (val: string) => void;
}) => {
  const { t } = useTranslation();

  const GROUPS = [
    { id: "near", label: t("rivals.sort.groupNear") },
    { id: "rank", label: t("rivals.sort.groupRank") },
    { id: "active", label: t("rivals.sort.groupActive") },
  ] as const;

  const SORT_ITEMS = [
    {
      label: t("rivals.sort.totalBpiNear"),
      value: "totalBpi_distance",
      group: "near",
    },
    {
      label: t("rivals.sort.notesNear"),
      value: "notes_distance",
      group: "near",
    },
    {
      label: t("rivals.sort.scratchNear"),
      value: "scratch_distance",
      group: "near",
    },
    {
      label: t("rivals.sort.chordNear"),
      value: "chord_distance",
      group: "near",
    },
    { label: t("rivals.sort.peakNear"), value: "peak_distance", group: "near" },
    {
      label: t("rivals.sort.chargeNear"),
      value: "charge_distance",
      group: "near",
    },
    {
      label: t("rivals.sort.soflanNear"),
      value: "soflan_distance",
      group: "near",
    },
    {
      label: t("rivals.sort.totalBpiDesc"),
      value: "totalBpi_desc",
      group: "rank",
    },
    { label: t("rivals.sort.notesDesc"), value: "notes_desc", group: "rank" },
    {
      label: t("rivals.sort.scratchDesc"),
      value: "scratch_desc",
      group: "rank",
    },
    { label: t("rivals.sort.chordDesc"), value: "chord_desc", group: "rank" },
    { label: t("rivals.sort.peakDesc"), value: "peak_desc", group: "rank" },
    { label: t("rivals.sort.chargeDesc"), value: "charge_desc", group: "rank" },
    { label: t("rivals.sort.soflanDesc"), value: "soflan_desc", group: "rank" },
    {
      label: t("rivals.sort.recentlyUpdated"),
      value: "totalBpi_newest",
      group: "active",
    },
  ];

  return (
    <Select value={`${sort}_${order}`} onValueChange={onChange}>
      <Box
        asChild
        h={9}
        w="full"
        borderStyle="none"
        bg="bpim-bg/50"
        color="bpim-text"
        _focus={{ ringColor: "blue-500" }}
      >
        <SelectTrigger>
          <SelectValue placeholder={t("rivals.sort.placeholder")} />
        </SelectTrigger>
      </Box>
      <Box asChild borderColor="bpim-border" bg="bpim-bg" color="bpim-text">
        <SelectContent>
          {GROUPS.map((group, index) => {
            const items = SORT_ITEMS.filter((i) => i.group === group.id);
            if (items.length === 0) return null;

            return (
              <React.Fragment key={group.id}>
                {index > 0 && (
                  <Box asChild bg="bpim-surface-2/60">
                    <SelectSeparator />
                  </Box>
                )}
                <SelectGroup>
                  <Box
                    asChild
                    px={2}
                    py={1.5}
                    fontSize="2xs"
                    fontWeight="bold"
                    color="bpim-muted"
                  >
                    <SelectLabel>{group.label}</SelectLabel>
                  </Box>
                  {items.map((item) => (
                    <Box asChild key={item.value} fontSize="xs">
                      <SelectItem value={item.value}>{item.label}</SelectItem>
                    </Box>
                  ))}
                </SelectGroup>
              </React.Fragment>
            );
          })}
        </SelectContent>
      </Box>
    </Select>
  );
};

export default SortSelector;
