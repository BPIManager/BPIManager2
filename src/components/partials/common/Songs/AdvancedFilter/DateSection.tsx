"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import dayjs from "@/lib/dayjs";
import FilterChoiceButton from "@/components/ui/complex/filter/choice-button";
import { Input } from "@/components/ui/input";
import Text from "@/components/ui/complex/typography/text";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { type TranslationKey } from "@/lib/i18n/translations";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

const PERIOD_VALUES = [
  "today",
  "yesterday",
  "thisWeek",
  "thisMonth",
  "past7",
  "past30",
] as const;

interface Props {
  since: string | undefined;
  until: string | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const DateSection = ({ since, until, onChange }: Props) => {
  const { t } = useTranslation();
  const PERIOD_OPTIONS = PERIOD_VALUES.map((value) => ({
    label: t(`filter.period.${value}` as TranslationKey),
    value,
  }));
  const isCustomActive =
    since && !PERIOD_OPTIONS.find((v) => v.value === since);

  return (
    <Stack asChild gap="lg">
      <section>
        <SectionTitle>{t("filter.lastUpdated")}</SectionTitle>
        <Inline gap="md" wrap align="stretch">
          {PERIOD_OPTIONS.map((opt) => (
            <FilterChoiceButton
              key={opt.value}
              selected={since === opt.value}
              aria-pressed={since === opt.value}
              onClick={() =>
                onChange({
                  since:
                    since === opt.value
                      ? undefined
                      : (opt.value as FilterParamsFrontend["since"]),
                  until: undefined,
                })
              }
            >
              {opt.label}
            </FilterChoiceButton>
          ))}
          <FilterChoiceButton
            selected={!!isCustomActive}
            aria-pressed={!!isCustomActive}
            onClick={() => {
              if (isCustomActive) {
                onChange({ since: undefined, until: undefined });
              } else {
                const today = dayjs().tz().format("YYYY-MM-DD");
                onChange({ since: today, until: today });
              }
            }}
          >
            {t("filter.period.custom")}
          </FilterChoiceButton>
        </Inline>

        {isCustomActive && (
          <Stack gap="lg" radius="lg" surface="subtle" padding="lg">
            <Grid templateColumns="date-range" gap="md" align="end">
              <Stack gap="sm">
                <Text as="label" size="10px" color="muted">
                  {t("filter.startDate")}
                </Text>
                <Input
                  type="date"
                  className="h-8 border-bpim-border bg-bpim-bg text-xs scheme-dark"
                  value={since || ""}
                  onChange={(e) => onChange({ since: e.target.value })}
                />
              </Stack>
              <Text
                variant="inherit"
                size="xs"
                color="subtle"
                marginBottom="md"
              >
                ~
              </Text>
              <Stack gap="sm">
                <Text as="label" size="10px" color="muted">
                  {t("filter.endDate")}
                </Text>
                <Input
                  type="date"
                  className="h-8 border-bpim-border bg-bpim-bg text-xs scheme-dark"
                  value={until || ""}
                  onChange={(e) => onChange({ until: e.target.value })}
                />
              </Stack>
            </Grid>
          </Stack>
        )}
      </section>
    </Stack>
  );
};

export default DateSection;
