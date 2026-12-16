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
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex as="section" direction="col" gap={3}>
      <Flex align="center" gap={3}>
        <SectionTitle>{t("filter.scoreCondition")}</SectionTitle>
        <Flex
          as="button"
          onClick={add}
          align="center"
          gap={1}
          textStyle="label"
          tone="primary"
          transition="colors"
          _hover={{ color: "bpim-primary/70" }}
        >
          <Box as={Plus} h={3} w={3} />
          {t("filter.scoreConditionAdd")}
        </Flex>
      </Flex>

      {filters.length > 0 && (
        <Flex direction="col" gap={2}>
          {filters.map((f) => (
            <Flex key={f.id} wrap="wrap" align="center" gap={2}>
              <Select
                value={f.metric}
                onValueChange={(v) =>
                  update(f.id, {
                    metric: v as ScoreFilterCondition["metric"],
                    value: "",
                  })
                }
              >
                <Box
                  asChild
                  h={8}
                  w={28}
                  borderColor="bpim-border"
                  bg="bpim-surface-2/60"
                  textStyle="body"
                  tone="default"
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </Box>
                <Box asChild borderColor="bpim-border" bg="bpim-bg">
                  <SelectContent>
                    <Box asChild textStyle="body">
                      <SelectItem value="scoreRate">
                        {t("filter.scoreRate")}
                      </SelectItem>
                    </Box>
                    <Box asChild textStyle="body">
                      <SelectItem value="djrank">DJRANK</SelectItem>
                    </Box>
                    <Box asChild textStyle="body">
                      <SelectItem value="bpi">BPI</SelectItem>
                    </Box>
                  </SelectContent>
                </Box>
              </Select>

              <Text textStyle="body" tone="muted">
                {t("filter.scoreConditionParticle")}
              </Text>

              {f.metric === "djrank" ? (
                <Select
                  value={f.value}
                  onValueChange={(v) => update(f.id, { value: v })}
                >
                  <Box
                    asChild
                    h={8}
                    w={20}
                    borderColor="bpim-border"
                    bg="bpim-surface-2/60"
                    textStyle="body"
                    tone="default"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder={t("filter.rank")} />
                    </SelectTrigger>
                  </Box>
                  <Box asChild borderColor="bpim-border" bg="bpim-bg">
                    <SelectContent>
                      {DJRANK_OPTIONS.map((r) => (
                        <Box asChild key={r} textStyle="body">
                          <SelectItem value={r}>{r}</SelectItem>
                        </Box>
                      ))}
                    </SelectContent>
                  </Box>
                </Select>
              ) : (
                <Box
                  asChild
                  h={8}
                  w={24}
                  borderColor="bpim-border"
                  bg="bpim-surface-2/60"
                  textStyle="body"
                  tone="default"
                  _placeholder={{ color: "bpim-muted" }}
                >
                  <Input
                    value={f.value}
                    onChange={(e) => update(f.id, { value: e.target.value })}
                    placeholder={f.metric === "bpi" ? "-15〜" : "0-100"}
                    type="number"
                    step={f.metric === "bpi" ? 0.01 : undefined}
                    min={f.metric === "bpi" ? -15 : 0}
                    max={f.metric === "bpi" ? undefined : 100}
                  />
                </Box>
              )}

              <Select
                value={f.operator}
                onValueChange={(v) =>
                  update(f.id, {
                    operator: v as ScoreFilterCondition["operator"],
                  })
                }
              >
                <Box
                  asChild
                  h={8}
                  w={24}
                  borderColor="bpim-border"
                  bg="bpim-surface-2/60"
                  textStyle="body"
                  tone="default"
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                </Box>
                <Box asChild borderColor="bpim-border" bg="bpim-bg">
                  <SelectContent>
                    <Box asChild textStyle="body">
                      <SelectItem value=">=">{t("filter.orMore")}</SelectItem>
                    </Box>
                    <Box asChild textStyle="body">
                      <SelectItem value="<=">{t("filter.orLess")}</SelectItem>
                    </Box>
                    <Box asChild textStyle="body">
                      <SelectItem value="=">{t("filter.equal")}</SelectItem>
                    </Box>
                  </SelectContent>
                </Box>
              </Select>

              <Box
                as="button"
                onClick={() => remove(f.id)}
                tone="muted"
                transition="colors"
                _hover={{ color: "red-400" }}
              >
                <Box as={X} h={4} w={4} />
              </Box>
            </Flex>
          ))}
        </Flex>
      )}
    </Flex>
  );
};

export default ScoreFilterSection;
