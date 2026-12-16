"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import dayjs from "@/lib/dayjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { type TranslationKey } from "@/lib/i18n/translations";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Flex as="section" direction="col" gap={3}>
      <SectionTitle>{t("filter.lastUpdated")}</SectionTitle>
      <Flex wrap="wrap" gap={2}>
        {PERIOD_OPTIONS.map((opt) => (
          <Box
            asChild
            key={opt.value}
            h={7}
            px={2}
            rounded="full"
            borderColor="bpim-border"
            bg={since === opt.value ? "bpim-primary" : "transparent"}
            color={since === opt.value ? undefined : "bpim-muted"}
          >
            <Button
              size="xs"
              variant={since === opt.value ? "default" : "outline"}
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
            </Button>
          </Box>
        ))}
        <Box
          asChild
          h={7}
          px={2}
          rounded="full"
          borderColor="bpim-border"
          bg={isCustomActive ? "bpim-primary" : "transparent"}
          color={isCustomActive ? undefined : "bpim-muted"}
        >
          <Button
            size="xs"
            variant={isCustomActive ? "default" : "outline"}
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
          </Button>
        </Box>
      </Flex>

      {isCustomActive && (
        <Flex direction="col" gap={3} rounded="lg" bg="bpim-surface-2/60" p={3}>
          <Grid cols="[1fr_auto_1fr]" align="end" gap={2}>
            <Flex direction="col" gap={1.5}>
              <Box asChild fontSize="2xs" color="bpim-muted">
                <Label>{t("filter.startDate")}</Label>
              </Box>
              <Box
                asChild
                h={8}
                borderColor="bpim-border"
                bg="bpim-bg"
                fontSize="xs"
                scheme="dark"
              >
                <Input
                  type="date"
                  value={since || ""}
                  onChange={(e) => onChange({ since: e.target.value })}
                />
              </Box>
            </Flex>
            <Text mb={2} color="bpim-subtle" fontSize="xs">
              ~
            </Text>
            <Flex direction="col" gap={1.5}>
              <Box asChild fontSize="2xs" color="bpim-muted">
                <Label>{t("filter.endDate")}</Label>
              </Box>
              <Box
                asChild
                h={8}
                borderColor="bpim-border"
                bg="bpim-bg"
                fontSize="xs"
                scheme="dark"
              >
                <Input
                  type="date"
                  value={until || ""}
                  onChange={(e) => onChange({ until: e.target.value })}
                />
              </Box>
            </Flex>
          </Grid>
        </Flex>
      )}
    </Flex>
  );
};

export default DateSection;
