"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";

const VersionSelect = ({
  version,
  onChange,
}: {
  version: string;
  onChange: (value: string) => void;
}) => {
  const { t } = useTranslation();

  return (
    <Select value={version} onValueChange={onChange}>
      <Box asChild w="full" textStyle="body" tone="default">
        <SelectTrigger size="lg">
          <SelectValue placeholder={t("rivals.version.label")} />
        </SelectTrigger>
      </Box>
      <Box asChild tone="default">
        <SelectContent>
          {versionsNonDisabledCollection.map((v) => (
            <Box asChild key={v.value} textStyle="body">
              <SelectItem value={v.value}>{v.label}</SelectItem>
            </Box>
          ))}
        </SelectContent>
      </Box>
    </Select>
  );
};

export default VersionSelect;
