import {
  IIDX_LEVELS,
  IIDX_DIFFICULTIES,
} from "@/constants/iidx/bpiDifficulties";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import ToggleChip from "@/components/ui/complex/form/toggle-chip/toggle-chip";

const DashBoardFilter = ({ withCompare }: { withCompare?: boolean }) => {
  const { t } = useTranslation();
  const {
    levels,
    diffs,
    version,
    compareVersion,
    toggleLevel,
    toggleDiff,
    setVersion,
    setCompareVersion,
  } = useStatsFilter();

  return (
    <Flex wrap="wrap" align="center" gapX={3} gapY={2}>
      <Flex gap={2} w={{ base: "full", sm: "auto" }}>
        <Select value={version} onValueChange={(val) => setVersion(val)}>
          <Box asChild flex={1} minW={{ sm: 36 }} textStyle="bodyStrong">
            <SelectTrigger size="lg" aria-label={t("filter.label.version")}>
              <SelectValue />
            </SelectTrigger>
          </Box>
          <SelectContent>
            {versionsNonDisabledCollection.map((v) => (
              <Box asChild key={v.value} textStyle="body">
                <SelectItem value={v.value}>{v.label}</SelectItem>
              </Box>
            ))}
          </SelectContent>
        </Select>

        {withCompare && (
          <Select
            value={compareVersion}
            onValueChange={(val) =>
              setCompareVersion(val === "_none" ? "" : val)
            }
          >
            <Box asChild flex={1} minW={{ sm: 36 }} textStyle="body">
              <SelectTrigger size="lg" aria-label={t("filter.label.compare")}>
                <SelectValue placeholder={t("dashboard.filter.noCompare")} />
              </SelectTrigger>
            </Box>
            <SelectContent>
              <Box asChild textStyle="body" tone="muted">
                <SelectItem value="_none">
                  {t("dashboard.filter.noCompare")}
                </SelectItem>
              </Box>
              {versionsNonDisabledCollection
                .filter((v) => v.value !== version)
                .map((v) => (
                  <Box asChild key={v.value} textStyle="body">
                    <SelectItem value={v.value}>{v.label}</SelectItem>
                  </Box>
                ))}
            </SelectContent>
          </Select>
        )}
      </Flex>

      <Flex role="group" aria-label={t("filter.label.level")} gap={1.5}>
        {IIDX_LEVELS.map((l) => (
          <ToggleChip
            key={l}
            appearance="gauge"
            pressed={levels.includes(l)}
            onClick={() => toggleLevel(l)}
          >
            ☆{l}
          </ToggleChip>
        ))}
      </Flex>
      <Flex role="group" aria-label={t("filter.label.difficulty")} gap={1.5}>
        {IIDX_DIFFICULTIES.map((d) => (
          <ToggleChip
            key={d}
            appearance="gauge"
            pressed={diffs.includes(d)}
            aria-label={d}
            onClick={() => toggleDiff(d)}
          >
            {d.slice(0, 1).toUpperCase()}
          </ToggleChip>
        ))}
      </Flex>
    </Flex>
  );
};

export { DashBoardFilter };
