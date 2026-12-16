import { Check, ListFilter } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import type { ViewFilter } from "./filters";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Swatch from "@/components/ui/complex/data/swatch/swatch";
import Text from "@/components/ui/complex/layout/box/text";

type Props = { value: ViewFilter; onChange: (v: ViewFilter) => void };

type Chip = { key: keyof ViewFilter; label: string; tone: string };

/** 絞り込みの 1 つの軸（見出しと、押すと入り・切りが変わるボタン） */
function Axis({
  label,
  chips,
  value,
  onChange,
}: {
  label: string;
  chips: Chip[];
  value: ViewFilter;
  onChange: (v: ViewFilter) => void;
}) {
  return (
    <Flex wrap="wrap" align="center" gap={1.5} role="group" aria-label={label}>
      <Text mr={0.5} textStyle="body" tone="muted">
        {label}
      </Text>
      {chips.map((c) => (
        <Flex
          as="button"
          inline
          key={c.key}
          type="button"
          aria-pressed={value[c.key]}
          onClick={() => onChange({ ...value, [c.key]: !value[c.key] })}
          align="center"
          gap={1}
          rounded="full"
          border
          padX="sm"
          padY="xs"
          textStyle="body"
          numeric
          tone={!value[c.key] ? "muted" : undefined}
          transition="colors"
          borderColor={!value[c.key] ? "bpim-border" : "current"}
          bg={value[c.key] ? "bpim-overlay" : undefined}
          borderStyle={!value[c.key] ? "dashed" : undefined}
          _focusVisible={{ outline: 2, outlineColor: "bpim-primary" }}
          className={value[c.key] ? c.tone : undefined}
        >
          {value[c.key] && <Box as={Check} h={3} w={3} aria-hidden />}
          {c.label}
        </Flex>
      ))}
    </Flex>
  );
}

/**
 * 一覧と譜面に出すノーツの絞り込み。判定と FAST/SLOW は別の軸なので、分けて並べる
 * （FAST/SLOW の絞り込みは、FAST/SLOW の付く GREAT・GOOD にだけ効く）
 */
export default function FilterChips({ value, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <Flex wrap="wrap" align="center" gapX={4} gapY={2}>
      <Flex as="span" inline align="center" gap={1} textStyle="bodyStrong">
        <Box as={ListFilter} h={3.5} w={3.5} aria-hidden />
        {t("videoAnalysis.browser.filters")}
      </Flex>
      <Axis
        label={t("videoAnalysis.browser.filterJudge")}
        value={value}
        onChange={onChange}
        chips={[
          { key: "gr", label: "GREAT", tone: JUDGE_TEXT.gr },
          { key: "gd", label: "GOOD", tone: JUDGE_TEXT.gd },
          { key: "bd", label: "BAD", tone: JUDGE_TEXT.bd },
          {
            key: "poor",
            label: t("videoAnalysis.summary.missPoor"),
            tone: JUDGE_TEXT.poor,
          },
        ]}
      />
      <Swatch
        as="span"
        paint="rule"
        shape="square"
        display={{ base: "hidden", sm: "block" }}
        h={4}
        w="px"
        aria-hidden
      />
      <Axis
        label={t("videoAnalysis.browser.filterTiming")}
        value={value}
        onChange={onChange}
        chips={[
          { key: "fast", label: "FAST", tone: TIMING_TEXT.fast },
          { key: "slow", label: "SLOW", tone: TIMING_TEXT.slow },
        ]}
      />
    </Flex>
  );
}
