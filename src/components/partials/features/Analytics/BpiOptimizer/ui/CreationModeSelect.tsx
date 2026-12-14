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
import Text from "@/components/ui/complex/typography/text";
import { Grid, Inline } from "@/components/ui/complex/layout/layout";
import { Button } from "@/components/ui/button";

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
    <Grid gap="xl" columns={1} smColumns={2} lgColumns={4}>
      {MODE_CARDS.map((card) => {
        const isLoading = card.key === "selfBestSet" && isSelfBestSetLoading;
        return (
          <Button
            variant="unstyled"
            radius="control"
            key={card.key}
            disabled={isLoading}
            onClick={() => {
              if (card.key === "import") return onImportClick();
              if (card.key === "selfBestSet") return onSelfBestSetClick();
              if (card.key === "singleBpiTarget")
                return onSingleBpiTargetClick();
              return onSelect(card.key);
            }}
            borderSide="all"
            borderColor="default"
            surface="base"
            transition="all"
            hoverBorderColor="primary-muted"
            group
            display="flex"
            direction="column"
            align="start"
            gap="md"
            padding="xl"
            textAlign="left"
            hoverRing="primary-soft"
          >
            <Inline gap="comfortable" align="center">
              <Inline
                height="8"
                width="8"
                background="primary-soft"
                transition="transform"
                groupHoverScale="md"
                foreground="primary"
                gap="none"
                align="center"
                justify="center"
                noShrink
                radius="full"
              >
                {isLoading ? (
                  <CircleDashed className="h-4 w-4 animate-spin" />
                ) : (
                  <card.icon className="h-4 w-4" />
                )}
              </Inline>
              <Text variant="strong">{t(card.titleKey)}</Text>
            </Inline>
            <Text variant="supporting-relaxed">{t(card.descKey)}</Text>
          </Button>
        );
      })}
    </Grid>
  );
};

export default CreationModeSelect;
