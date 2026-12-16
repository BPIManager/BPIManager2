"use client";

import { useState } from "react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RANK_TABLE } from "@/constants/iidx/rankBorders";
import { CustomGoalConfig } from "@/types/metrics/aaa";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

const MODAL_RANKS = [
  { label: "MAX", ratio: 1 },
  ...RANK_TABLE.filter((r) =>
    ["MAX-", "AAA", "AA", "A", "B"].includes(r.label),
  ).sort((a, b) => b.ratio - a.ratio),
];

type Selection = (typeof MODAL_RANKS)[number]["label"] | "percentage";

const toSelection = (config: CustomGoalConfig | null): Selection => {
  if (!config) return "AAA";
  if (config.type === "percentage") return "percentage";
  return (MODAL_RANKS.find((r) => r.label === config.label)?.label ??
    "AAA") as Selection;
};

interface Props {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initial: CustomGoalConfig | null;
  onSave: (config: CustomGoalConfig) => void;
}

const CustomGoalModal = ({ open, onOpenChange, initial, onSave }: Props) => {
  const [selection, setSelection] = useState<Selection>(toSelection(initial));
  const [offsetDir, setOffsetDir] = useState<"+" | "-">(() =>
    initial?.type === "djRank" && initial.offset < 0 ? "-" : "+",
  );
  const [offsetInput, setOffsetInput] = useState<string>(() =>
    initial?.type === "djRank" && initial.offset !== 0
      ? String(Math.abs(initial.offset))
      : "",
  );
  const [percentageInput, setPercentageInput] = useState<string>(() =>
    initial?.type === "percentage"
      ? String(Math.round(initial.ratio * 1000) / 10)
      : "",
  );

  const percentageValid = (() => {
    const v = parseFloat(percentageInput);
    return !isNaN(v) && v > 0 && v <= 100;
  })();

  const canSave = selection !== "percentage" || percentageValid;

  const handleSave = () => {
    if (!canSave) return;
    if (selection === "percentage") {
      onSave({ type: "percentage", ratio: parseFloat(percentageInput) / 100 });
    } else {
      const preset = MODAL_RANKS.find((p) => p.label === selection)!;
      const absOffset = parseInt(offsetInput) || 0;
      const signedOffset = offsetDir === "+" ? absOffset : -absOffset;
      onSave({
        type: "djRank",
        label: preset.label,
        ratio: preset.ratio,
        offset: signedOffset,
      });
    }
    onOpenChange(false);
  };

  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={onOpenChange}
      title="カスタム目標を設定"
      description="設定はこの端末にのみ保存されます"
      size="sm"
      footer={
        <Button onClick={handleSave} disabled={!canSave}>
          保存
        </Button>
      }
    >
      <Flex direction="col" gap={1.5}>
        {MODAL_RANKS.map((rank) => {
          const isSelected = selection === rank.label;
          return (
            <Flex
              as="label"
              key={rank.label}
              cursor="pointer"
              align="center"
              gap={3}
              rounded="lg"
              border
              px={3}
              py={2.5}
              transition="colors"
              borderColor={isSelected ? "bpim-primary" : "bpim-border"}
              bg={isSelected ? "bpim-primary/10" : "bpim-surface"}
              _hover={{
                borderColor: isSelected ? undefined : "bpim-primary/40",
              }}
            >
              <Box asChild accent="bpim-primary">
                <input
                  type="radio"
                  name="custom-goal"
                  value={rank.label}
                  checked={isSelected}
                  onChange={() => setSelection(rank.label as Selection)}
                />
              </Box>
              <Text w={12} fontSize="sm" fontWeight="black" color="bpim-text">
                {rank.label}
              </Text>
              <Text w={12} fontFamily="mono" fontSize="2xs" color="bpim-muted">
                {Math.round(rank.ratio * 1000) / 10}%
              </Text>
              <Flex
                ml="auto"
                align="center"
                gap={1.5}
                transition="opacity"
                pointerEvents={!isSelected ? "none" : undefined}
                opacity={!isSelected ? 30 : undefined}
              >
                <Select
                  value={offsetDir}
                  onValueChange={(v) => setOffsetDir(v as "+" | "-")}
                >
                  <Box
                    asChild
                    h={7}
                    w={14}
                    borderColor="bpim-border"
                    bg="bpim-bg/30"
                    fontSize="xs"
                    color="bpim-text"
                    _focus={{ ringColor: "blue-500" }}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                  </Box>
                  <Box asChild borderColor="bpim-border" bg="bpim-bg">
                    <SelectContent>
                      <Box asChild fontSize="xs" fontFamily="mono">
                        <SelectItem value="+">+</SelectItem>
                      </Box>
                      <Box asChild fontSize="xs" fontFamily="mono">
                        <SelectItem value="-">-</SelectItem>
                      </Box>
                    </SelectContent>
                  </Box>
                </Select>
                <Box
                  asChild
                  h={7}
                  w={20}
                  borderColor="bpim-border"
                  bg="bpim-bg/20"
                  fontSize="xs"
                  color="bpim-text"
                  _placeholder={{ color: "bpim-muted" }}
                  _focusVisible={{ ringColor: "blue-500" }}
                >
                  <Input
                    type="number"
                    min={0}
                    step={1}
                    value={offsetInput}
                    placeholder="0"
                    onClick={(e) => e.stopPropagation()}
                    onChange={(e) => {
                      setSelection(rank.label as Selection);
                      setOffsetInput(e.target.value);
                    }}
                  />
                </Box>
                <Text fontSize="2xs" color="bpim-muted">
                  pt
                </Text>
              </Flex>
            </Flex>
          );
        })}

        <Flex
          as="label"
          cursor="pointer"
          align="center"
          gap={3}
          rounded="lg"
          border
          px={3}
          py={2.5}
          transition="colors"
          borderColor={
            selection === "percentage" ? "bpim-primary" : "bpim-border"
          }
          bg={selection === "percentage" ? "bpim-primary/10" : "bpim-surface"}
          _hover={{
            borderColor:
              selection === "percentage" ? undefined : "bpim-primary/40",
          }}
        >
          <Box asChild accent="bpim-primary">
            <input
              type="radio"
              name="custom-goal"
              value="percentage"
              checked={selection === "percentage"}
              onChange={() => setSelection("percentage")}
            />
          </Box>
          <Text flex={1} fontSize="sm" fontWeight="black" color="bpim-text">
            スコアレート
          </Text>
          <Flex
            align="center"
            gap={1.5}
            transition="opacity"
            pointerEvents={selection !== "percentage" ? "none" : undefined}
            opacity={selection !== "percentage" ? 30 : undefined}
          >
            <Box
              asChild
              h={7}
              w={20}
              borderColor={
                selection === "percentage" &&
                !percentageValid &&
                percentageInput !== ""
                  ? "bpim-danger"
                  : "bpim-border"
              }
              bg="bpim-bg/20"
              fontSize="xs"
              color="bpim-text"
              _placeholder={{ color: "bpim-muted" }}
              _focusVisible={{ ringColor: "blue-500" }}
            >
              <Input
                type="number"
                min={0.1}
                max={100}
                step={0.1}
                value={percentageInput}
                placeholder="88.9"
                onClick={(e) => e.stopPropagation()}
                onChange={(e) => {
                  setSelection("percentage");
                  setPercentageInput(e.target.value);
                }}
              />
            </Box>
            <Box asChild fontSize="2xs" color="bpim-muted">
              <Label>%</Label>
            </Box>
          </Flex>
        </Flex>
      </Flex>
    </ResponsiveSheet>
  );
};

export default CustomGoalModal;
