import {
  IIDX_LEVELS,
  IIDX_DIFFICULTIES,
} from "@/constants/iidx/bpiDifficulties";
import { useStatsFilter } from "@/contexts/stats/FilterContext";
import { versionsNonDisabledCollection } from "@/constants/iidx/versionTitles";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import FilterField from "@/components/ui/complex/form/filter-field/filter-field";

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
    <DashCard padding="md">
      <Flex
        direction={{ base: "col", lg: "row" }}
        align={{ base: "start", lg: "center" }}
        gap={2}
      >
        <Box asChild w={{ base: "full", lg: "auto" }} minW={{ lg: 60 }}>
          <FilterField
            label={t("filter.label.version")}
            htmlFor="dashboard-version"
          >
            <Select value={version} onValueChange={(val) => setVersion(val)}>
              <Box asChild h={9} w="full" textStyle="body">
                <SelectTrigger id="dashboard-version">
                  <SelectValue placeholder="Select version" />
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
          </FilterField>
        </Box>

        {withCompare && (
          <Box asChild w={{ base: "full", lg: "auto" }} minW={{ lg: 60 }}>
            <FilterField
              label={t("filter.label.compare")}
              htmlFor="dashboard-compare"
            >
              <Select
                value={compareVersion}
                onValueChange={(val) =>
                  setCompareVersion(val === "_none" ? "" : val)
                }
              >
                <Box asChild h={9} w="full" textStyle="body">
                  <SelectTrigger id="dashboard-compare">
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
            </FilterField>
          </Box>
        )}

        <Box asChild w="full">
          <FilterField label={t("filter.label.level")}>
            <Flex h={9} align="center" wrap="wrap" gapX={4} gapY={2}>
              {IIDX_LEVELS.map((l) => (
                <Flex key={l} align="center" gap={2}>
                  <Box asChild h={4} w={4}>
                    <Checkbox
                      id={`level-${l}`}
                      checked={levels.includes(l)}
                      onCheckedChange={() => toggleLevel(l)}
                    />
                  </Box>
                  <Box asChild cursor="pointer" textStyle="body" tone="default">
                    <Label htmlFor={`level-${l}`}>☆{l}</Label>
                  </Box>
                </Flex>
              ))}
            </Flex>
          </FilterField>
        </Box>

        <Box asChild w="full">
          <FilterField label={t("filter.label.difficulty")}>
            <Flex h={9} align="center" wrap="wrap" gapX={4} gapY={2}>
              {IIDX_DIFFICULTIES.map((d) => (
                <Flex key={d} align="center" gap={2}>
                  <Box asChild h={4} w={4}>
                    <Checkbox
                      id={`diff-${d}`}
                      checked={diffs.includes(d)}
                      onCheckedChange={() => toggleDiff(d)}
                    />
                  </Box>
                  <Box asChild cursor="pointer" textStyle="body" tone="default">
                    <Label htmlFor={`diff-${d}`}>
                      {d.slice(0, 1).toUpperCase()}
                    </Label>
                  </Box>
                </Flex>
              ))}
            </Flex>
          </FilterField>
        </Box>
      </Flex>
    </DashCard>
  );
};

export { DashBoardFilter };
