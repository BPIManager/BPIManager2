import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import Text from "@/components/ui/complex/typography/text";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { A_RANKS } from "@/constants/iidx/arenaRanks";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid, Stack, Inline } from "@/components/ui/complex/layout/layout";

const AnalysisControls = ({
  version,
  onVersionChange,
  rank,
  onRankChange,
  level,
  onLevelChange,
}: {
  version: string;
  onVersionChange: (v: string) => void;
  rank: string;
  onRankChange: (r: string) => void;
  level: string;
  onLevelChange: (l: string) => void;
}) => {
  const { t } = useTranslation();
  return (
    <div className="rounded-xl border border-bpim-border bg-bpim-bg/80 p-4 shadow-sm backdrop-blur-md">
      <Grid gap="xl" columns={1} smColumns={3}>
        <Stack gap="md">
          <Text
            paddingX="xs"
            variant="inherit"
            size="10px"
            weight="black"
            color="muted"
            tracking="widest"
            transform="uppercase"
          >
            Version
          </Text>
          <Select value={version} onValueChange={onVersionChange}>
            <SelectTrigger className="h-9 border-bpim-border bg-bpim-surface-2/60 text-xs text-bpim-text focus:ring-blue-500">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-bpim-border bg-bpim-bg">
              {versionsNonDisabledCollection.map((v) => (
                <SelectItem key={v.value} value={v.value} className="text-xs">
                  {v.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack>

        <Stack gap="md">
          <Text
            paddingX="xs"
            variant="inherit"
            size="10px"
            weight="black"
            color="muted"
            tracking="widest"
            transform="uppercase"
          >
            {t("page.arenaAverage.rank")}
          </Text>
          <Select value={rank} onValueChange={onRankChange}>
            <SelectTrigger className="h-9 border-bpim-border bg-bpim-surface-2/60 text-sm font-bold text-bpim-text">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="border-bpim-border bg-bpim-bg">
              {A_RANKS.map((r) => (
                <SelectItem key={r} value={r} className="text-sm font-bold">
                  {r}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Stack>

        <Stack gap="md">
          <Text
            paddingX="xs"
            variant="inherit"
            size="10px"
            weight="black"
            color="muted"
            tracking="widest"
            transform="uppercase"
          >
            Level
          </Text>
          <RadioGroup
            value={level}
            onValueChange={onLevelChange}
            className="flex h-9 items-center gap-8"
          >
            {["11", "12"].map((lv) => (
              <Inline key={lv} gap="md" align="center">
                <RadioGroupItem
                  value={lv}
                  id={`analysis-lv-${lv}`}
                  className="border-bpim-primary"
                />
                <Text
                  as="label"
                  htmlFor={`analysis-lv-${lv}`}
                  cursor="pointer"
                  size="sm"
                  weight="bold"
                  color="text"
                >
                  ☆{lv}
                </Text>
              </Inline>
            ))}
          </RadioGroup>
        </Stack>
      </Grid>
    </div>
  );
};

export default AnalysisControls;
