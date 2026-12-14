"use client";

import { FilterParamsFrontend } from "@/types/songs/score";
import { verNameArr } from "@/constants/iidx/versionTitles";
import { CheckboxChoice } from "@/components/ui/complex/filter/checkbox-choices";
import Text from "@/components/ui/complex/typography/text";
import { ScrollArea } from "@/components/ui/scroll-area";
import SectionTitle from "./SectionTitle";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid, Stack } from "@/components/ui/complex/layout/layout";

interface Props {
  versions: number[] | undefined;
  onChange: (val: Partial<FilterParamsFrontend>) => void;
}

const VersionSection = ({ versions, onChange }: Props) => {
  const { t } = useTranslation();
  return (
    <Stack asChild gap="lg">
      <section>
        <SectionTitle>{t("filter.songVersion")}</SectionTitle>
        <ScrollArea className="h-50 w-full pr-4">
          <Grid gap="md" columns={2}>
            {verNameArr.map((name, index) => {
              if (!name) return null;
              const isChecked = versions?.includes(index) ?? false;
              return (
                <CheckboxChoice
                  key={index}
                  label={<Text variant="body" truncate>{name}</Text>}
                  checked={isChecked}
                  onToggle={() => {
                    const current = versions ?? [];
                    const next = isChecked ? current.filter((value) => value !== index) : [...current, index];
                    onChange({ versions: next });
                  }}
                />
              );
            })}
          </Grid>
        </ScrollArea>
      </section>
    </Stack>
  );
};

export default VersionSection;
