import { Check, ListFilter } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import { JUDGE_TEXT, TIMING_TEXT } from "@/constants/theme/judgeColors";
import { cn } from "@/lib/utils";
import type { ViewFilter } from "./filters";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <Inline role="group" aria-label={label} gap="sm" wrap align="center">
      <Text variant="supporting" marginEnd="micro">
        {label}
      </Text>
      {chips.map((c) => (
        <Button
          variant="unstyled"
          key={c.key}
          type="button"
          aria-pressed={value[c.key]}
          onClick={() => onChange({ ...value, [c.key]: !value[c.key] })}
          className={cn("inline-flex", value[c.key] ? cn("border-current", c.tone) : "")}
          align={"center"}
          gap={"xs"}
          radius={"full"}
          borderSide={"all"}
          paddingX={"comfortable"}
          paddingY={"xs"}
          textFamily={"mono"}
          textSize={"xs"}
          transition={"colors"}
          focusOutline={"primary"}
          surface={value[c.key] ? "overlay" : undefined}
          borderStyle={!value[c.key] ? "dashed" : undefined}
          borderColor={!value[c.key] ? "default" : undefined}
          foreground={!value[c.key] ? "muted" : undefined}
        >
          {value[c.key] && <Check className="h-3 w-3" aria-hidden />}
          {c.label}
        </Button>
      ))}
    </Inline>
  );
}

/**
 * 一覧と譜面に出すノーツの絞り込み。判定と FAST/SLOW は別の軸なので、分けて並べる
 * （FAST/SLOW の絞り込みは、FAST/SLOW の付く GREAT・GOOD にだけ効く）
 */
export default function FilterChips({ value, onChange }: Props) {
  const { t } = useTranslation();
  return (
    <Inline gapX="xl" gapY="md" wrap align="center">
      <Inline asChild inline align="center" gap="xs">
        <Text variant="inherit" size="xs" weight="bold">
          <ListFilter className="h-3.5 w-3.5" aria-hidden />
          {t("videoAnalysis.browser.filters")}
        </Text>
      </Inline>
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
      <Text
        variant="inherit"
        as="span"
        display="hidden"
        smDisplay="block"
        className="h-4 w-px bg-bpim-border"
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
    </Inline>
  );
}
