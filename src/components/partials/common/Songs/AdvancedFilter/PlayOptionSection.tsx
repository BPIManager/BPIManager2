"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { PLAY_OPTIONS, type PlayOption } from "@/types/songs/playOptions";
import PlaySideToggle from "@/components/partials/common/Charts/PlaySideToggle";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import HelpTooltip, {
  HelpSection,
} from "@/components/ui/complex/feedback/help-tooltip/help-tooltip";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

interface Props {
  playOptions: PlayOption[] | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const PlayOptionSection = ({ playOptions = [], onChange }: Props) => {
  const { t } = useTranslation();
  const toggle = (option: PlayOption) =>
    onChange({
      playOptions: playOptions.includes(option)
        ? playOptions.filter((o) => o !== option)
        : [...playOptions, option],
    });

  return (
    <Flex as="section" direction="col" gap={3}>
      <Flex align="center" justify="between" gap={2}>
        <Flex align="center" gap={2}>
          <SectionTitle>{t("filter.playOption")}</SectionTitle>
          <HelpTooltip>
            <p>{t("filter.playOption.help.intro")}</p>
            <HelpSection title={t("filter.playOption.help.criteria")}>
              <p>{t("filter.playOption.help.layout")}</p>
              <p>{t("filter.playOption.help.sRandom")}</p>
            </HelpSection>
          </HelpTooltip>
        </Flex>
        <PlaySideToggle />
      </Flex>
      <Grid cols={3} gap={2}>
        {PLAY_OPTIONS.map((option) => (
          <Flex key={option} align="center" gap={2}>
            <Checkbox
              id={`playOption-${option}`}
              checked={playOptions.includes(option)}
              onCheckedChange={() => toggle(option)}
            />
            <Box asChild textStyle="bodyStrong">
              <Label htmlFor={`playOption-${option}`}>{option}</Label>
            </Box>
          </Flex>
        ))}
      </Grid>
    </Flex>
  );
};

export default PlayOptionSection;
