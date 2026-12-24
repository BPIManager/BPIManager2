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
import SegmentedControl from "@/components/ui/complex/navigation/segmented-control/segmented-control";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Surface from "@/components/ui/complex/layout/surface/surface";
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

interface TargetInputProps {
  targetBpiInput: string;
  onTargetBpiChange: (v: string) => void;
  onKeyDown: (e: React.KeyboardEvent) => void;
  inputError: boolean;
  maxStepsInput: string;
  onMaxStepsChange: (v: string) => void;
}

interface DatasetProps {
  datasetVersion: BpiOptimizerDatasetVersion;
  onDatasetVersionChange: (v: BpiOptimizerDatasetVersion) => void;
}

interface AlgorithmProps {
  searchMode: "fastest" | "flexible";
  onSearchModeChange: (mode: "fastest" | "flexible") => void;
  considerCurrentTotalBpi: boolean;
  onConsiderCurrentTotalBpiChange: (v: boolean) => void;
}

interface RadarFilterProps {
  radarElements: OptimizerFilterGroup<RadarCategory>;
  strongRadarCategories: RadarCategory[];
  weakRadarCategories: RadarCategory[];
}

/** 入力はセクションごとにまとめ、そのまま各セクションへ渡す */
interface OptimizerFormProps {
  target: TargetInputProps;
  dataset: DatasetProps;
  algorithm: AlgorithmProps;
  strategies: OptimizerFilterGroup<OptimizerStrategy>;
  radar: RadarFilterProps;
  currentTotalBpi: number | null;
  isLoading: boolean;
  onSubmit: () => void;
}

const TargetInputSection = ({
  targetBpiInput,
  onTargetBpiChange,
  onKeyDown,
  inputError,
  maxStepsInput,
  onMaxStepsChange,
}: TargetInputProps) => {
  const { t } = useTranslation();
  return (
    <Grid cols={{ base: 1, md: 2 }} gap={6}>
      <Flex direction="col" gap={2}>
        <Box asChild textStyle="bodyStrong" tone="muted">
          <Label>{t("optimizer.targetBpiLabel")}</Label>
        </Box>
        <Box asChild h={12} textStyle="title" numeric padL="lg">
          <Input
            aria-invalid={inputError}
            type="text"
            inputMode="decimal"
            value={targetBpiInput}
            onChange={(e) => onTargetBpiChange(e.target.value)}
            onKeyDown={onKeyDown}
          />
        </Box>
      </Flex>

      <Flex direction="col" gap={2}>
        <Box asChild textStyle="bodyStrong" tone="muted">
          <Label>{t("optimizer.maxStepsLabel")}</Label>
        </Box>
        <Box asChild h={12} textStyle="title" numeric>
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
}: DatasetProps) => {
  const { t } = useTranslation();
  const [pickerOpen, setPickerOpen] = useState(false);
  const isSelfBest = datasetVersion === "self-best";
  const label = isSelfBest
    ? t("optimizer.datasetSelfBestLabel")
    : (versionTitles.find((v) => v.num === datasetVersion)?.title ??
      datasetVersion);

  return (
    <Flex direction="col" gap={3}>
      <Box asChild textStyle="bodyStrong" tone="muted">
        <Label>{t("optimizer.datasetLabel")}</Label>
      </Box>
      <Surface
        display="flex"
        variant="sunken"
        padding="sm"
        interactive
        as="button"
        type="button"
        onClick={() => setPickerOpen(true)}
        w="full"
        align="center"
        justify="between"
        gap={2}
        textAlign="left"
      >
        <Flex
          as="span"
          align="center"
          gap={2}
          textStyle="bodyStrong"
          tone="default"
        >
          {isSelfBest && <Box as={History} h={3.5} w={3.5} tone="primary" />}
          {label}
        </Flex>
        <Box as={ChevronRight} h={4} w={4} shrink={0} tone="subtle" />
      </Surface>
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
}: AlgorithmProps) => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" gap={3}>
      <Box asChild textStyle="bodyStrong" tone="muted">
        <Label>{t("optimizer.algorithmLabel")}</Label>
      </Box>
      <SegmentedControl
        fullWidth
        label={t("optimizer.algorithmLabel")}
        value={searchMode}
        onChange={onSearchModeChange}
        options={[
          {
            value: "fastest",
            label: t("optimizer.mode.fastest.label"),
            description: t("optimizer.mode.fastest.desc"),
          },
          {
            value: "flexible",
            label: t("optimizer.mode.flexible.label"),
            description: t("optimizer.mode.flexible.desc"),
          },
        ]}
      />
      <Surface
        display="flex"
        variant="sunken"
        padding="md"
        selected={considerCurrentTotalBpi}
        interactive
        as="label"
        align="center"
        gap={3}
        cursor="pointer"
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
          tone={considerCurrentTotalBpi ? "primary" : "subtle"}
        />
        <Text textStyle="bodyStrong">
          {t("optimizer.considerCurrentBpiLabel")}
        </Text>
      </Surface>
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
      <Box asChild textStyle="bodyStrong" tone="muted">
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
          <Surface
            display="flex"
            variant="sunken"
            padding="md"
            selected={strategies.value.includes(item.key as OptimizerStrategy)}
            interactive
            as="label"
            key={item.key}
            align="center"
            gap={3}
            cursor="pointer"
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
              tone={
                strategies.value.includes(item.key as OptimizerStrategy)
                  ? "primary"
                  : "subtle"
              }
            >
              <item.icon />
            </Box>
            <Text textStyle="bodyStrong">{item.label}</Text>
          </Surface>
        ))}
      </Grid>
    </Flex>
  );
};

const RadarFilterSection = ({
  radarElements,
  strongRadarCategories,
  weakRadarCategories,
}: RadarFilterProps) => {
  const { t } = useTranslation();
  return (
    <Flex direction="col" gap={3}>
      <Flex align="center" gap={2}>
        <Box asChild textStyle="bodyStrong" tone="muted">
          <Label>{t("optimizer.radarFilterLabel")}</Label>
        </Box>
        <Text textStyle="body" tone="subtle">
          {t("optimizer.radarFilterHint")}
        </Text>
      </Flex>
      <Grid cols={{ base: 2, sm: 3 }} gap={2}>
        {ALL_RADAR_ELEMENTS.map((cat) => {
          const isChecked = radarElements.value.includes(cat);
          const isStrong = strongRadarCategories.includes(cat);
          const isWeak = weakRadarCategories.includes(cat);
          return (
            <Surface
              display="flex"
              variant="sunken"
              padding="md"
              selected={isChecked}
              interactive
              as="label"
              key={cat}
              align="center"
              gap={2}
              cursor="pointer"
            >
              <Box asChild srOnly>
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={() => radarElements.onToggle(cat)}
                />
              </Box>
              <Text
                textStyle="bodyStrong"
                tone={isChecked ? "default" : "subtle"}
              >
                {RADAR_LABELS[cat]}
              </Text>
              {isStrong && (
                <Box asChild ml="auto">
                  <Badge variant="warning" size="sm">
                    {t("optimizer.strong")}
                  </Badge>
                </Box>
              )}
              {isWeak && !isStrong && (
                <Box asChild ml="auto">
                  <Badge variant="info" size="sm">
                    {t("optimizer.weak")}
                  </Badge>
                </Box>
              )}
            </Surface>
          );
        })}
      </Grid>
    </Flex>
  );
};

const OptimizerForm = ({
  target,
  dataset,
  algorithm,
  strategies,
  radar,
  currentTotalBpi,
  isLoading,
  onSubmit,
}: OptimizerFormProps) => {
  const { t } = useTranslation();
  return (
    <Flex asChild direction="col" gap={6}>
      <DashCard>
        <Flex align="center" justify="between" rule="bottom" padB="sm">
          <Flex as="h2" textStyle="heading" align="center" gap={2}>
            {t("optimizer.form.settings")}
          </Flex>
          {currentTotalBpi !== null && (
            <Surface
              display="flex"
              variant="tint"
              padding="md"
              shape="pill"
              align="center"
              gap={2}
              textStyle="bodyStrong"
              tone="muted"
            >
              {t("optimizer.currentBpiLabel")}:{" "}
              <BpiChip bpi={currentTotalBpi} size="xs" />
            </Surface>
          )}
        </Flex>

        <TargetInputSection {...target} />

        <DatasetSection {...dataset} />

        <Grid cols={{ base: 1, md: 2 }} gap={8}>
          <AlgorithmSection {...algorithm} />
          <PlayStyleSection strategies={strategies} />
        </Grid>

        <RadarFilterSection {...radar} />

        <OptimizerGuide />

        <Box asChild w="full" h={12} textStyle="heading" tone="onAccent">
          <Button
            onClick={onSubmit}
            disabled={
              isLoading ||
              target.inputError ||
              !target.targetBpiInput ||
              !target.maxStepsInput
            }
          >
            {isLoading ? <InlineSpinner /> : t("optimizer.submit")}
          </Button>
        </Box>
      </DashCard>
    </Flex>
  );
};

export default OptimizerForm;
