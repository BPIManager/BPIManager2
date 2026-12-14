"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import FilterChoiceButton from "@/components/ui/complex/filter/choice-button";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SCORE_LIST_DEFAULT_PLAY_STATE } from "@/utils/songs/playState";
import type { TranslationKey } from "@/lib/i18n/translations";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface Props {
  /** true=プレイ済みのみ / false=未プレイのみ / null=すべて / undefined=既定 */
  isMyPlayed: boolean | null | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const OPTIONS: { value: boolean | null; label: TranslationKey }[] = [
  { value: null, label: "filter.playState.all" },
  { value: true, label: "filter.playState.played" },
  { value: false, label: "filter.playState.unplayed" },
];

const PlayStateSection = ({ isMyPlayed, onChange }: Props) => {
  const { t } = useTranslation();
  const current =
    isMyPlayed === undefined ? SCORE_LIST_DEFAULT_PLAY_STATE : isMyPlayed;
  return (
    <Stack asChild gap="lg">
      <section>
        <SectionTitle>{t("filter.playState")}</SectionTitle>
        <Inline role="radiogroup" gap="md" align="center">
          {OPTIONS.map((o) => (
            <FilterChoiceButton
              key={String(o.value)}
              type="button"
              role="radio"
              aria-checked={current === o.value}
              selected={current === o.value}
              onClick={() => onChange({ isMyPlayed: o.value })}
            >
              {t(o.label)}
            </FilterChoiceButton>
          ))}
        </Inline>
      </section>
    </Stack>
  );
};

export default PlayStateSection;
