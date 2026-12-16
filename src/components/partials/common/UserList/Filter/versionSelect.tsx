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
      <Box
        asChild
        h={9}
        w="full"
        borderStyle="none"
        bg="bpim-bg/50"
        color="bpim-text"
        _focus={{ ringColor: "blue-500" }}
      >
        <SelectTrigger>
          <SelectValue placeholder={t("rivals.version.label")} />
        </SelectTrigger>
      </Box>
      <Box asChild borderColor="bpim-border" bg="bpim-bg" color="bpim-text">
        <SelectContent>
          {versionsNonDisabledCollection.map((v) => (
            <Box asChild key={v.value} fontSize="xs">
              <SelectItem value={v.value}>{v.label}</SelectItem>
            </Box>
          ))}
        </SelectContent>
      </Box>
    </Select>
  );
};

export default VersionSelect;
