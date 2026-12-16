"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { verNameArr } from "@/constants/iidx/versionTitles";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";

interface Props {
  versions: number[] | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const VersionSection = ({ versions, onChange }: Props) => {
  const { t } = useTranslation();
  return (
    <Flex as="section" direction="col" gap={3}>
      <SectionTitle>{t("filter.songVersion")}</SectionTitle>
      <Box asChild h={50} w="full" padR="lg">
        <ScrollArea>
          <Grid cols={2} gap={2}>
            {verNameArr.map((name, index) => {
              if (!name) return null;
              const isChecked = versions?.includes(index);
              return (
                <Flex key={index} align="center" gap={2}>
                  <Checkbox
                    id={`ver-${index}`}
                    checked={isChecked}
                    onCheckedChange={() => {
                      const current = versions || [];
                      const next = isChecked
                        ? current.filter((i) => i !== index)
                        : [...current, index];
                      onChange({ versions: next });
                    }}
                  />
                  <Box asChild textStyle="body" truncate>
                    <Label htmlFor={`ver-${index}`}>{name}</Label>
                  </Box>
                </Flex>
              );
            })}
          </Grid>
        </ScrollArea>
      </Box>
    </Flex>
  );
};

export default VersionSection;
