import {
  Sparkles,
  ListChecks,
  History,
  Download,
  Target,
  TrendingUp,
  ShieldCheck,
  CircleDashed,
  type LucideIcon,
} from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { TranslationKey } from "@/lib/i18n/translations";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";
import Surface from "@/components/ui/complex/layout/surface/surface";

const MODE_CARDS: {
  key:
    | "auto"
    | "custom"
    | "selfBestSet"
    | "import"
    | "singleBpiTarget"
    | "strongGoal"
    | "weakGoal";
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
    key: "strongGoal",
    icon: TrendingUp,
    titleKey: "optimizer.mode.strongGoalCard.title",
    descKey: "optimizer.mode.strongGoalCard.desc",
  },
  {
    key: "weakGoal",
    icon: ShieldCheck,
    titleKey: "optimizer.mode.weakGoalCard.title",
    descKey: "optimizer.mode.weakGoalCard.desc",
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
  onSelect: (mode: "auto" | "custom" | "strongGoal" | "weakGoal") => void;
  onImportClick: () => void;
  onSelfBestSetClick: () => void;
  isSelfBestSetLoading?: boolean;
  onSingleBpiTargetClick: () => void;
}) => {
  const { t } = useTranslation();

  return (
    <Flex direction="col" gap={4}>
      {MODE_CARDS.map((card) => {
        const isLoading = card.key === "selfBestSet" && isSelfBestSetLoading;
        return (
          <Surface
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
            direction="col"
            align="start"
            gap={2}
            textAlign="left"
            variant="raised"
            padding="lg"
            interactive
            display="flex"
          >
            <Flex align="center" gap={2}>
              <Surface
                h={8}
                w={8}
                shrink={0}
                align="center"
                justify="center"
                tone="primary"
                variant="accent"
                shape="circle"
                display="flex"
              >
                {isLoading ? (
                  <InlineSpinner icon={CircleDashed} />
                ) : (
                  <Box asChild h={4} w={4}>
                    <card.icon />
                  </Box>
                )}
              </Surface>
              <Text textStyle="heading" tone="default">
                {t(card.titleKey)}
              </Text>
            </Flex>
            <Text textStyle="body" prose tone="muted">
              {t(card.descKey)}
            </Text>
          </Surface>
        );
      })}
    </Flex>
  );
};

export default CreationModeSelect;
