"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SCORE_LIST_DEFAULT_PLAY_STATE } from "@/utils/songs/playState";
import type { TranslationKey } from "@/lib/i18n/translations";
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import Flex from "@/components/ui/complex/layout/box/flex";

interface Props {
  /** true=プレイ済みのみ / false=未プレイのみ / null=すべて / undefined=既定 */
  isMyPlayed: boolean | null | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

type PlayStateKey = "all" | "played" | "unplayed";

const OPTIONS: {
  key: PlayStateKey;
  value: boolean | null;
  label: TranslationKey;
}[] = [
  { key: "all", value: null, label: "filter.playState.all" },
  { key: "played", value: true, label: "filter.playState.played" },
  { key: "unplayed", value: false, label: "filter.playState.unplayed" },
];

const PlayStateSection = ({ isMyPlayed, onChange }: Props) => {
  const { t } = useTranslation();
  const current =
    isMyPlayed === undefined ? SCORE_LIST_DEFAULT_PLAY_STATE : isMyPlayed;
  return (
    <Flex as="section" direction="col" gap={3}>
      <SectionTitle>{t("filter.playState")}</SectionTitle>
      <SegmentedControl
        label={t("filter.playState")}
        value={OPTIONS.find((o) => o.value === current)?.key ?? "all"}
        onChange={(key) =>
          onChange({ isMyPlayed: OPTIONS.find((o) => o.key === key)!.value })
        }
        options={OPTIONS.map((o) => ({ value: o.key, label: t(o.label) }))}
      />
    </Flex>
  );
};

export default PlayStateSection;
