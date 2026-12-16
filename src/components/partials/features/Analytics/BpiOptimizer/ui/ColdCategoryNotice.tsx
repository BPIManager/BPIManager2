import { Info } from "lucide-react";
import type { ColdCategoryAdvisory } from "@/types/bpi-optimizer";
import { RADAR_LABELS } from "./shared";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface ColdCategoryNoticeProps {
  coldCategories: ColdCategoryAdvisory[];
}

const ColdCategoryNotice = ({ coldCategories }: ColdCategoryNoticeProps) => {
  const { t, tFormat } = useTranslation();

  return (
    <Flex
      rounded="xl"
      border
      borderColor="bpim-primary/30"
      bg="bpim-primary/5"
      p={4}
      direction="col"
      gap={3}
    >
      <Flex align="start" gap={2}>
        <Box as={Info} h={4} w={4} tone="primary" shrink={0} mt={0.5} />
        <Flex direction="col" gap={1}>
          <Text as="p" textStyle="heading" tone="primary">
            {t("optimizer.coldStart.title")}
          </Text>
          <Text as="p" textStyle="body" tone="muted">
            {t("optimizer.coldStart.description")}
          </Text>
        </Flex>
      </Flex>
      <Flex direction="col" gap={2}>
        {coldCategories.map((advisory) => (
          <Flex
            key={advisory.category}
            rounded="lg"
            border
            borderColor="bpim-border"
            bg="bpim-surface"
            p={3}
            direction="col"
            gap={1}
          >
            <Flex align="center" justify="between">
              <Text textStyle="bodyStrong">
                {RADAR_LABELS[advisory.category]}
              </Text>
              <Text textStyle="body" tone="subtle">
                {tFormat("optimizer.coldStart.playedCount", {
                  count: advisory.playedCount,
                })}
              </Text>
            </Flex>
            {advisory.suggestions.length > 0 && (
              <Flex direction="col" gap={0.5}>
                <Text textStyle="body" tone="subtle">
                  {t("optimizer.coldStart.suggestionsLabel")}
                </Text>
                <Box as="ul" textStyle="body" tone="default" listStyle="inside">
                  {advisory.suggestions.map((s) => (
                    <li key={s.songId}>
                      {s.title} [{s.difficulty}]
                    </li>
                  ))}
                </Box>
              </Flex>
            )}
          </Flex>
        ))}
      </Flex>
    </Flex>
  );
};

export default ColdCategoryNotice;
