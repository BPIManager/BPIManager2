import { Info } from "lucide-react";
import type { ColdCategoryAdvisory } from "@/types/bpi-optimizer";
import { RADAR_LABELS } from "./shared";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

interface ColdCategoryNoticeProps {
  coldCategories: ColdCategoryAdvisory[];
}

const ColdCategoryNotice = ({ coldCategories }: ColdCategoryNoticeProps) => {
  const { t, tFormat } = useTranslation();

  return (
    <Stack
      borderColor="primary-soft"
      background="primary-faint"
      gap="lg"
      radius="card"
      border="default"
      padding="xl"
    >
      <Inline gap="md" align="start">
        <Info className="h-4 w-4 text-bpim-primary shrink-0 mt-0.5" />
        <Stack gap="xs">
          <Text
            variant="inherit"
            as="p"
            size="sm"
            weight="bold"
            color="primary"
          >
            {t("optimizer.coldStart.title")}
          </Text>
          <Text as="p" variant="supporting" leading="snug">
            {t("optimizer.coldStart.description")}
          </Text>
        </Stack>
      </Inline>
      <Stack gap="md">
        {coldCategories.map((advisory) => (
          <Stack
            key={advisory.category}
            gap="xs"
            radius="lg"
            border="default"
            surface="base"
            padding="lg"
          >
            <Inline gap="none" align="center" justify="between">
              <Text variant="inherit" size="xs" weight="bold">
                {RADAR_LABELS[advisory.category]}
              </Text>
              <Text variant="inherit" size="xs" color="subtle">
                {tFormat("optimizer.coldStart.playedCount", {
                  count: advisory.playedCount,
                })}
              </Text>
            </Inline>
            {advisory.suggestions.length > 0 && (
              <Stack gap="micro">
                <Text variant="inherit" size="xs" color="subtle">
                  {t("optimizer.coldStart.suggestionsLabel")}
                </Text>
                <ul className="text-xs text-bpim-text list-disc list-inside">
                  {advisory.suggestions.map((s) => (
                    <li key={s.songId}>
                      {s.title} [{s.difficulty}]
                    </li>
                  ))}
                </ul>
              </Stack>
            )}
          </Stack>
        ))}
      </Stack>
    </Stack>
  );
};

export default ColdCategoryNotice;
