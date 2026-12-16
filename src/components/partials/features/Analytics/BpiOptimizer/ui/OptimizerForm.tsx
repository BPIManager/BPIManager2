import { useState } from "react";
import { ChevronRight, CircleDashed, History, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import type { OptimizerStrategy } from "@/types/bpi-optimizer";
import type { RadarCategory } from "@/types/stats/radar";
import type { BpiOptimizerDatasetVersion } from "@/hooks/analytics/useBpiOptimizer";
import { versionTitles } from "@/constants/iidx/versionTitles";
import BpiChip from "./BpiChip";
import OptimizerGuide from "./OptimizerGuide";
import DatasetPickerDrawer from "./DatasetPickerDrawer";
import { RADAR_LABELS } from "./shared";
import { useTranslation } from "@/hooks/common/useTranslation";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const ALL_RADAR_ELEMENTS: RadarCategory[] = [
  "NOTES",
  "CHORD",
  "PEAK",
  "CHARGE",
  "SCRATCH",
  "SOFLAN",
];

interface OptimizerFilterGroup<T> {
  value: T[];
  onToggle: (item: T) => void;
}

interface OptimizerFormProps {
  targetBpiInput: string;
  onTargetBpiChange: (v: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  onSubmit: () => void;
  inputError: boolean;
  isLoading: boolean;
  strategies: OptimizerFilterGroup<OptimizerStrategy>;
  radarElements: OptimizerFilterGroup<RadarCategory>;
  strongRadarCategories: RadarCategory[];
  weakRadarCategories: RadarCategory[];
  currentTotalBpi: number | null;
  maxStepsInput: string;
  onMaxStepsChange: (v: string) => void;
  searchMode: "fastest" | "flexible";
  onSearchModeChange: (mode: "fastest" | "flexible") => void;
  considerCurrentTotalBpi: boolean;
  onConsiderCurrentTotalBpiChange: (v: boolean) => void;
  datasetVersion: BpiOptimizerDatasetVersion;
  onDatasetVersionChange: (v: BpiOptimizerDatasetVersion) => void;
}

const TargetInputSection = ({
  targetBpiInput,
  onTargetBpiChange,
  onKeyDown,
  inputError,
  maxStepsInput,
  onMaxStepsChange,
}: {
  targetBpiInput: string;
  onTargetBpiChange: (v: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  inputError: boolean;
  maxStepsInput: string;
  onMaxStepsChange: (v: string) => void;
}) => {
  const { t } = useTranslation();
  return (
    <Grid cols={{ base: 1, md: 2 }} gap={6}>
      <Flex direction="col" gap={2}>
        <Box asChild fontSize="xs" fontWeight="black" color="bpim-muted">
          <Label>{t("optimizer.targetBpiLabel")}</Label>
        </Box>
        <Box
          asChild
          h={12}
          fontSize="lg"
          fontFamily="mono"
          pl={4}
          bg="bpim-bg"
          border={2}
          transition="all"
          borderColor={inputError ? "bpim-danger" : "bpim-border"}
          _focus={{ borderColor: inputError ? undefined : "bpim-primary" }}
        >
          <Input
            type="number"
            value={targetBpiInput}
            onChange={(e) => onTargetBpiChange(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </Box>
      </Flex>

      <Flex direction="col" gap={2}>
        <Box asChild fontSize="xs" fontWeight="black" color="bpim-muted">
          <Label>{t("optimizer.maxStepsLabel")}</Label>
        </Box>
        <Box
          asChild
          h={12}
          fontSize="lg"
          fontFamily="mono"
          bg="bpim-bg"
          border={2}
          borderColor="bpim-border"
          _focus={{ borderColor: "bpim-primary" }}
        >
          <Input
            type="number"
            value={maxStepsInput}
            onChange={(e) => onMaxStepsChange(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </Box>
      </Flex>
    </Grid>
  );
};

const DatasetSection = ({
  datasetVersion,
  onDatasetVersionChange,
}: {
  datasetVersion: BpiOptimizerDatasetVersion;
  onDatasetVersionChange: (v: BpiOptimizerDatasetVersion) => void;
}) => {
  const { t } = useTranslation();
  const [pickerOpen, setPickerOpen] = useState(false);
  const isSelfBest = datasetVersion === "self-best";
  const label = isSelfBest
    ? t("optimizer.datasetSelfBestLabel")
    : (versionTitles.find((v) => v.num === datasetVersion)?.title ??
      datasetVersion);

  return (
    <Flex direction="col" gap={3}>
      <Box asChild fontSize="xs" fontWeight="black" color="bpim-muted">
        <Label>{t("optimizer.datasetLabel")}</Label>
      </Box>
      <Flex
        as="button"
        type="button"
        onClick={() => setPickerOpen(true)}
        w="full"
        align="center"
        justify="between"
        gap={2}
        rounded="lg"
        border
        borderColor="bpim-border"
        bg="bpim-bg"
        px={3}
        py={2.5}
        textAlign="left"
        transition="colors"
        _hover={{ bg: "bpim-overlay" }}
      >
        <Flex
          as="span"
          align="center"
          gap={2}
          fontSize="xs"
          fontWeight="bold"
          color="bpim-text"
        >
          {isSelfBest && (
            <Box as={History} h={3.5} w={3.5} color="bpim-primary" />
          )}
          {label}
        </Flex>
        <Box as={ChevronRight} h={4} w={4} shrink={0} color="bpim-subtle" />
      </Flex>
      <DatasetPickerDrawer
        open={pickerOpen}
        onOpenChange={setPickerOpen}
        value={datasetVersion}
        onPick={onDatasetVersionChange}
      />
    </Flex>
  );
};

const AlgorithmSection = ({
  searchMode,
  onSearchModeChange,
  considerCurrentTotalBpi,
  onConsiderCurrentTotalBpiChange,
}: {
  searchMode: "fastest" | "flexible";
  onSearchModeChange: (mode: "fastest" | "flexible") => void;
  considerCurrentTotalBpi: boolean;
  onConsiderCurrentTotalBpiChange: (v: boolean) => void;
}) => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" gap={3}>
      <Box asChild fontSize="xs" fontWeight="black" color="bpim-muted">
        <Label>{t("optimizer.algorithmLabel")}</Label>
      </Box>
      <Flex p={1} bg="bpim-bg" rounded="xl" border borderColor="bpim-border">
        {[
          {
            id: "fastest",
            label: t("optimizer.mode.fastest.label"),
            desc: t("optimizer.mode.fastest.desc"),
          },
          {
            id: "flexible",
            label: t("optimizer.mode.flexible.label"),
            desc: t("optimizer.mode.flexible.desc"),
          },
        ].map((mode) => (
          <Flex
            as="button"
            key={mode.id}
            onClick={() =>
              onSearchModeChange(mode.id as "fastest" | "flexible")
            }
            flex={1}
            py={2}
            px={3}
            rounded="lg"
            fontSize="xs"
            fontWeight="bold"
            transition="all"
            direction="col"
            align="center"
            bg={searchMode === mode.id ? "bpim-surface" : undefined}
            color={searchMode === mode.id ? "bpim-primary" : "bpim-subtle"}
            shadow={searchMode === mode.id ? "sm" : undefined}
            ring={searchMode === mode.id ? 1 : undefined}
            ringColor={searchMode === mode.id ? "bpim-border" : undefined}
            _hover={{ color: searchMode === mode.id ? undefined : "bpim-text" }}
          >
            <span>{mode.label}</span>
            <Text fontSize="xs" opacity={60} fontWeight="normal">
              {mode.desc}
            </Text>
          </Flex>
        ))}
      </Flex>
      <Flex
        as="label"
        align="center"
        gap={3}
        p={2}
        rounded="lg"
        border
        cursor="pointer"
        transition="colors"
        borderColor={
          considerCurrentTotalBpi ? "bpim-primary/40" : "bpim-border"
        }
        bg={considerCurrentTotalBpi ? "bpim-primary/5" : "bpim-bg"}
        _hover={{ bg: considerCurrentTotalBpi ? undefined : "bpim-overlay" }}
      >
        <Box asChild srOnly>
          <Checkbox
            checked={considerCurrentTotalBpi}
            onCheckedChange={(checked) =>
              onConsiderCurrentTotalBpiChange(checked === true)
            }
          />
        </Box>
        <Box
          as={TrendingUp}
          h={3.5}
          w={3.5}
          color={considerCurrentTotalBpi ? "bpim-primary" : "bpim-subtle"}
        />
        <Text fontSize="xs" fontWeight="bold">
          {t("optimizer.considerCurrentBpiLabel")}
        </Text>
      </Flex>
    </Flex>
  );
};

const PlayStyleSection = ({
  strategies,
}: {
  strategies: OptimizerFilterGroup<OptimizerStrategy>;
}) => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" gap={3}>
      <Box asChild fontSize="xs" fontWeight="black" color="bpim-muted">
        <Label>{t("optimizer.playStyleLabel")}</Label>
      </Box>
      <Grid cols={1} gap={2}>
        {[
          {
            key: "unplayed",
            label: t("optimizer.strategy.unplayed"),
            icon: CircleDashed,
          },
          {
            key: "played",
            label: t("optimizer.strategy.played"),
            icon: TrendingUp,
          },
        ].map((item) => (
          <Flex
            as="label"
            key={item.key}
            align="center"
            gap={3}
            p={2}
            rounded="lg"
            border
            cursor="pointer"
            transition="colors"
            borderColor={
              strategies.value.includes(item.key as OptimizerStrategy)
                ? "bpim-primary/40"
                : "bpim-border"
            }
            bg={
              strategies.value.includes(item.key as OptimizerStrategy)
                ? "bpim-primary/5"
                : "bpim-bg"
            }
            _hover={{
              bg: strategies.value.includes(item.key as OptimizerStrategy)
                ? undefined
                : "bpim-overlay",
            }}
          >
            <Box asChild srOnly>
              <Checkbox
                checked={strategies.value.includes(
                  item.key as OptimizerStrategy,
                )}
                onCheckedChange={() =>
                  strategies.onToggle(item.key as OptimizerStrategy)
                }
              />
            </Box>
            <Box
              asChild
              h={3.5}
              w={3.5}
              color={
                strategies.value.includes(item.key as OptimizerStrategy)
                  ? "bpim-primary"
                  : "bpim-subtle"
              }
            >
              <item.icon />
            </Box>
            <Text fontSize="xs" fontWeight="bold">
              {item.label}
            </Text>
          </Flex>
        ))}
      </Grid>
    </Flex>
  );
};

const RadarFilterSection = ({
  radarElements,
  strongRadarCategories,
  weakRadarCategories,
}: {
  radarElements: OptimizerFilterGroup<RadarCategory>;
  strongRadarCategories: RadarCategory[];
  weakRadarCategories: RadarCategory[];
}) => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" gap={3}>
      <Flex align="center" gap={2}>
        <Box asChild fontSize="xs" fontWeight="black" color="bpim-muted">
          <Label>{t("optimizer.radarFilterLabel")}</Label>
        </Box>
        <Text fontSize="xs" color="bpim-subtle">
          {t("optimizer.radarFilterHint")}
        </Text>
      </Flex>
      <Grid cols={{ base: 2, sm: 3 }} gap={2}>
        {ALL_RADAR_ELEMENTS.map((cat) => {
          const isChecked = radarElements.value.includes(cat);
          const isStrong = strongRadarCategories.includes(cat);
          const isWeak = weakRadarCategories.includes(cat);
          return (
            <Flex
              as="label"
              key={cat}
              align="center"
              gap={2}
              p={2}
              rounded="lg"
              border
              cursor="pointer"
              transition="colors"
              borderColor={isChecked ? "bpim-primary/40" : "bpim-border"}
              bg={isChecked ? "bpim-primary/5" : "bpim-bg"}
              _hover={{ bg: isChecked ? undefined : "bpim-overlay" }}
            >
              <Box asChild srOnly>
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={() => radarElements.onToggle(cat)}
                />
              </Box>
              <Text
                fontSize="xs"
                fontWeight="bold"
                color={isChecked ? "bpim-text" : "bpim-subtle"}
              >
                {RADAR_LABELS[cat]}
              </Text>
              {isStrong && (
                <Box
                  asChild
                  fontSize="xs"
                  h={4}
                  px={1.5}
                  ml="auto"
                  bg="bpim-warning/15"
                  color="bpim-warning"
                  border
                  borderColor="bpim-warning/30"
                  fontWeight="bold"
                >
                  <Badge>{t("optimizer.strong")}</Badge>
                </Box>
              )}
              {isWeak && !isStrong && (
                <Box
                  asChild
                  fontSize="xs"
                  h={4}
                  px={1.5}
                  ml="auto"
                  bg="bpim-info/15"
                  color="bpim-info"
                  border
                  borderColor="bpim-info/30"
                  fontWeight="bold"
                >
                  <Badge>{t("optimizer.weak")}</Badge>
                </Box>
              )}
            </Flex>
          );
        })}
      </Grid>
    </Flex>
  );
};

const OptimizerForm = ({
  targetBpiInput,
  onTargetBpiChange,
  maxStepsInput,
  onMaxStepsChange,
  onKeyDown,
  onSubmit,
  inputError,
  isLoading,
  strategies,
  currentTotalBpi,
  searchMode,
  onSearchModeChange,
  considerCurrentTotalBpi,
  onConsiderCurrentTotalBpiChange,
  radarElements,
  strongRadarCategories,
  weakRadarCategories,
  datasetVersion,
  onDatasetVersionChange,
}: OptimizerFormProps) => {
  const { t } = useTranslation();
  return (
    <Flex asChild direction="col" gap={6}>
      <DashCard>
        <Flex
          align="center"
          justify="between"
          borderB
          borderColor="bpim-border"
          pb={2}
        >
          <Flex as="h2" fontSize="sm" fontWeight="bold" align="center" gap={2}>
            {t("optimizer.form.settings")}
          </Flex>
          {currentTotalBpi !== null && (
            <Flex
              align="center"
              gap={2}
              fontSize="xs"
              fontWeight="bold"
              color="bpim-muted"
              bg="bpim-bg"
              px={2}
              py={2}
              rounded="full"
            >
              {t("optimizer.currentBpiLabel")}:{" "}
              <BpiChip bpi={currentTotalBpi} size="xs" />
            </Flex>
          )}
        </Flex>

        <TargetInputSection
          targetBpiInput={targetBpiInput}
          onTargetBpiChange={onTargetBpiChange}
          onKeyDown={onKeyDown}
          inputError={inputError}
          maxStepsInput={maxStepsInput}
          onMaxStepsChange={onMaxStepsChange}
        />

        <DatasetSection
          datasetVersion={datasetVersion}
          onDatasetVersionChange={onDatasetVersionChange}
        />

        <Grid cols={{ base: 1, md: 2 }} gap={8}>
          <AlgorithmSection
            searchMode={searchMode}
            onSearchModeChange={onSearchModeChange}
            considerCurrentTotalBpi={considerCurrentTotalBpi}
            onConsiderCurrentTotalBpiChange={onConsiderCurrentTotalBpiChange}
          />
          <PlayStyleSection strategies={strategies} />
        </Grid>

        <RadarFilterSection
          radarElements={radarElements}
          strongRadarCategories={strongRadarCategories}
          weakRadarCategories={weakRadarCategories}
        />

        <OptimizerGuide />

        <Box
          asChild
          w="full"
          h={12}
          bg="bpim-primary"
          color="white"
          fontWeight="black"
          fontSize="sm"
          _hover={{ bg: "bpim-primary/90" }}
        >
          <Button
            onClick={onSubmit}
            disabled={
              isLoading || inputError || !targetBpiInput || !maxStepsInput
            }
          >
            {isLoading ? (
              <Box as={CircleDashed} animate="spin" />
            ) : (
              t("optimizer.submit")
            )}
          </Button>
        </Box>
      </DashCard>
    </Flex>
  );
};

export default OptimizerForm;
