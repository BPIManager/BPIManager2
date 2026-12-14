"use client";

import SelectControl from "@/components/ui/complex/filter/select-control";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";

const VersionSelect = ({
  version,
  onChange,
}: {
  version: string;
  onChange: (value: string) => void;
}) => {
  const { t } = useTranslation();

  return (
    <SelectControl
      value={version}
      onValueChange={onChange}
      placeholder={t("filter.version")}
      tone="background"
      className="h-9 w-full border-none bg-bpim-bg/50"
      itemClassName="text-xs"
      options={versionsNonDisabledCollection}
    />
  );
};

export default VersionSelect;
