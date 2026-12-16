"use client";

import NativeSelect from "@/components/ui/complex/form/native-select/native-select";
import SectionOrderEditor from "@/components/ui/complex/user/section-order-editor/section-order-editor";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";
import { trophyLabel } from "@/utils/profile/settings";
import { HIDDEN_PROFILE_SECTIONS } from "@/constants/profile/settings";
import type { TranslationKey } from "@/lib/i18n/translations";
import type {
  ProfileSectionKey,
  ProfileSettings,
  Trophy,
  TrophyCategory,
} from "@/types/users/profileSettings";

interface Props {
  settings: ProfileSettings;
  trophies: Trophy[];
  onChange: (settings: ProfileSettings) => void;
}

const SECTION_LABELS: Record<ProfileSectionKey, TranslationKey> = {
  trophies: "settings.profile.sections.trophies",
  gallery: "settings.profile.sections.gallery",
  activity: "settings.profile.sections.activity",
  distribution: "settings.profile.sections.distribution",
  versionBpm: "settings.profile.sections.versionBpm",
  bpiHistory: "settings.profile.sections.bpiHistory",
  bpiBox: "settings.profile.sections.bpiBox",
  tower: "settings.profile.sections.tower",
  radar: "settings.profile.sections.radar",
  arenaHistory: "settings.profile.sections.arenaHistory",
};

/** 称号と、サマリに表示するコンテンツの並び */
const CustomizeSection = ({ settings, trophies, onChange }: Props) => {
  const { t } = useTranslation();
  const earned = trophies.filter((tr) => tr.tier !== null);
  const isHidden = (key: ProfileSectionKey) =>
    HIDDEN_PROFILE_SECTIONS.includes(key);

  return (
    <>
      {!isHidden("trophies") && (
        <Surface display="flex" padding="lg" direction="col" gap={3}>
          <Text as="p" textStyle="bodyStrong" tone="muted">
            {t("settings.profile.title.label")}
          </Text>
          <NativeSelect
            value={settings.titleKey ?? ""}
            onChange={(e) =>
              onChange({
                ...settings,
                titleKey: (e.target.value || null) as TrophyCategory | null,
              })
            }
          >
            <option value="">{t("settings.profile.title.none")}</option>
            {earned.map((tr) => (
              <option key={tr.category} value={tr.category}>
                {trophyLabel(tr.category, t("profile.sidebar.totalBpi"))}{" "}
                {tr.tier}
              </option>
            ))}
          </NativeSelect>
        </Surface>
      )}

      <Surface display="flex" padding="lg" direction="col" gap={3}>
        <Text as="p" textStyle="bodyStrong" tone="muted">
          {t("settings.profile.sections.label")}
        </Text>
        <SectionOrderEditor
          items={settings.sections
            .filter((s) => !isHidden(s.key))
            .map((s) => ({ ...s, label: t(SECTION_LABELS[s.key]) }))}
          onChange={(items) =>
            onChange({
              ...settings,
              sections: [
                ...items.map(({ key, visible }) => ({ key, visible })),
                ...settings.sections.filter((s) => isHidden(s.key)),
              ],
            })
          }
          labels={{ reorder: t("dashboard.layoutSettings.reorderAria") }}
        />
      </Surface>
    </>
  );
};

export default CustomizeSection;
