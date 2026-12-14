"use client";

import {
  FilterParamsFrontend,
  ScoreFilterCondition,
} from "@/types/songs/score";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, X } from "lucide-react";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

const DJRANK_OPTIONS = [
  "MAX-",
  "AAA",
  "AA",
  "A",
  "B",
  "C",
  "D",
  "E",
  "F",
] as const;

interface Props {
  scoreFilters: ScoreFilterCondition[] | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const ScoreFilterSection = ({ scoreFilters, onChange }: Props) => {
  const { t } = useTranslation();
  const filters = scoreFilters ?? [];

  const add = () => {
    onChange({
      scoreFilters: [
        ...filters,
        {
          id: crypto.randomUUID(),
          metric: "scoreRate",
          operator: ">=",
          value: "",
        },
      ],
    });
  };

  const remove = (id: string) => {
    onChange({ scoreFilters: filters.filter((f) => f.id !== id) });
  };

  const update = (id: string, updates: Partial<ScoreFilterCondition>) => {
    onChange({
      scoreFilters: filters.map((f) =>
        f.id === id ? { ...f, ...updates } : f,
      ),
    });
  };

  return (
    <Stack asChild gap="lg">
      <section>
        <Inline gap="lg" align="center">
          <SectionTitle>{t("filter.scoreCondition")}</SectionTitle>
          <Button
            variant="unstyled"
            onClick={add}
            textSize="10px"
            foreground="primary"
            hoverForeground="primary-dim"
            transition="colors"
            display="flex"
            align="center"
            gap="xs"
            weight="bold"
          >
            <Plus className="h-3 w-3" />
            {t("filter.scoreConditionAdd")}
          </Button>
        </Inline>

        {filters.length > 0 && (
          <Stack gap="md">
            {filters.map((f) => (
              <Inline key={f.id} gap="md" wrap align="center">
                <Select
                  value={f.metric}
                  onValueChange={(v) =>
                    update(f.id, {
                      metric: v as ScoreFilterCondition["metric"],
                      value: "",
                    })
                  }
                >
                  <SelectTrigger className="h-8 w-28 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-bpim-border bg-bpim-bg">
                    <SelectItem value="scoreRate" className="text-xs">
                      {t("filter.scoreRate")}
                    </SelectItem>
                    <SelectItem value="djrank" className="text-xs">
                      DJRANK
                    </SelectItem>
                    <SelectItem value="bpi" className="text-xs">
                      BPI
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Text variant="supporting">
                  {t("filter.scoreConditionParticle")}
                </Text>

                {f.metric === "djrank" ? (
                  <Select
                    value={f.value}
                    onValueChange={(v) => update(f.id, { value: v })}
                  >
                    <SelectTrigger className="h-8 w-20 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text">
                      <SelectValue placeholder={t("filter.rank")} />
                    </SelectTrigger>
                    <SelectContent className="border-bpim-border bg-bpim-bg">
                      {DJRANK_OPTIONS.map((r) => (
                        <SelectItem key={r} value={r} className="text-xs">
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                ) : (
                  <Input
                    value={f.value}
                    onChange={(e) => update(f.id, { value: e.target.value })}
                    placeholder={f.metric === "bpi" ? "-15〜" : "0-100"}
                    className="h-8 w-24 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text placeholder:text-bpim-muted"
                    type="number"
                    step={f.metric === "bpi" ? 0.01 : undefined}
                    min={f.metric === "bpi" ? -15 : 0}
                    max={f.metric === "bpi" ? undefined : 100}
                  />
                )}

                <Select
                  value={f.operator}
                  onValueChange={(v) =>
                    update(f.id, {
                      operator: v as ScoreFilterCondition["operator"],
                    })
                  }
                >
                  <SelectTrigger className="h-8 w-24 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-bpim-border bg-bpim-bg">
                    <SelectItem value=">=" className="text-xs">
                      {t("filter.orMore")}
                    </SelectItem>
                    <SelectItem value="<=" className="text-xs">
                      {t("filter.orLess")}
                    </SelectItem>
                    <SelectItem value="=" className="text-xs">
                      {t("filter.equal")}
                    </SelectItem>
                  </SelectContent>
                </Select>

                <Button

                  variant="unstyled"
                  onClick={() => remove(f.id)}
                  foreground="muted"
                  hoverForeground="red-400"
                  transition="colors"
                >
                  <X className="h-4 w-4" />
                </Button>
              </Inline>
            ))}
          </Stack>
        )}
      </section>
    </Stack>
  );
};

export default ScoreFilterSection;
