import {
  Sparkles,
  ListChecks,
  History,
  Download,
  Target,
  CircleDashed,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";

const MODE_CARDS: {
  key: "auto" | "custom" | "selfBestSet" | "import" | "singleBpiTarget";
  icon: LucideIcon;
  titleKey: TranslationKey;
  descKey: TranslationKey;
}[] = [
  {
    key: "auto",
    icon: Sparkles,
    titleKey: "optimizer.mode.autoCard.title",
    descKey: "optimizer.mode.autoCard.desc",
  },
  {
    key: "custom",
    icon: ListChecks,
    titleKey: "optimizer.mode.customCard.title",
    descKey: "optimizer.mode.customCard.desc",
  },
  {
    key: "selfBestSet",
    icon: History,
    titleKey: "optimizer.mode.selfBestSetCard.title",
    descKey: "optimizer.mode.selfBestSetCard.desc",
  },
  {
    key: "singleBpiTarget",
    icon: Target,
    titleKey: "optimizer.mode.singleBpiTargetCard.title",
    descKey: "optimizer.mode.singleBpiTargetCard.desc",
  },
  {
    key: "import",
    icon: Download,
    titleKey: "optimizer.mode.importCard.title",
    descKey: "optimizer.mode.importCard.desc",
  },
];

const CreationModeSelect = ({
  onSelect,
  onImportClick,
  onSelfBestSetClick,
  isSelfBestSetLoading,
  onSingleBpiTargetClick,
}: {
  onSelect: (mode: "auto" | "custom") => void;
  onImportClick: () => void;
  onSelfBestSetClick: () => void;
  isSelfBestSetLoading?: boolean;
  onSingleBpiTargetClick: () => void;
}) => {
  const { t } = useTranslation();

  return (
    <Grid cols={{ base: 1, sm: 2, lg: 4 }} gap={4}>
      {MODE_CARDS.map((card) => {
        const isLoading = card.key === "selfBestSet" && isSelfBestSetLoading;
        return (
          <Flex
            as="button"
            key={card.key}
            disabled={isLoading}
            onClick={() => {
              if (card.key === "import") return onImportClick();
              if (card.key === "selfBestSet") return onSelfBestSetClick();
              if (card.key === "singleBpiTarget")
                return onSingleBpiTargetClick();
              return onSelect(card.key);
            }}
            group
            direction="col"
            align="start"
            gap={2}
            rounded="xl"
            border
            borderColor="bpim-border"
            bg="bpim-surface"
            pad="lg"
            textAlign="left"
            transition="all"
            _hover={{
              borderColor: "bpim-primary/50",
              ring: 2,
              ringColor: "bpim-primary/20",
            }}
            _disabled={{ opacity: 50 }}
          >
            <Flex align="center" gap={2}>
              <Flex
                h={8}
                w={8}
                shrink={0}
                align="center"
                justify="center"
                rounded="full"
                bg="bpim-primary/10"
                tone="primary"
                transition="transform"
                _groupHover={{ scale: 110 }}
              >
                {isLoading ? (
                  <InlineSpinner icon={CircleDashed} />
                ) : (
                  <Box asChild h={4} w={4}>
                    <card.icon />
                  </Box>
                )}
              </Flex>
              <Text textStyle="heading" tone="default">
                {t(card.titleKey)}
              </Text>
            </Flex>
            <Text textStyle="body" prose tone="muted">
              {t(card.descKey)}
            </Text>
          </Flex>
        );
      })}
    </Grid>
  );
};

export default CreationModeSelect;
