import { useState } from "react";
import { ChevronRight, CircleDashed, History, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import Text from "@/components/ui/complex/typography/text";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { OptimizerStrategy } from "@/types/bpi-optimizer";
import type { RadarCategory } from "@/types/stats/radar";
import type { BpiOptimizerDatasetVersion } from "@/hooks/analytics/useBpiOptimizer";
import { versionTitles } from "@/constants/iidx/versionTitles";
import BpiChip from "./BpiChip";
import OptimizerGuide from "./OptimizerGuide";
import DatasetPickerDrawer from "./DatasetPickerDrawer";
import { RADAR_LABELS } from "./shared";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Grid, Inline, Stack } from "@/components/ui/complex/layout/layout";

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
    <Grid gap="3xl" columns={1} mdColumns={2}>
      <Stack asChild gap="md">
        <div>
          <Text
            as="label"
            size="xs"
            weight="black"
            color="muted"
            tracking="tighter"
            transform="uppercase"
          >
            {t("optimizer.targetBpiLabel")}
          </Text>
          <Input
            type="number"
            value={targetBpiInput}
            onChange={(e) => onTargetBpiChange(e.target.value)}
            onKeyDown={onKeyDown}
            className={cn(
              "h-12 text-lg font-mono pl-4 bg-bpim-bg border-2 transition-all",
              inputError
                ? "border-bpim-danger"
                : "border-bpim-border focus:border-bpim-primary",
            )}
          />
        </div>
      </Stack>

      <Stack asChild gap="md">
        <div>
          <Text
            as="label"
            size="xs"
            weight="black"
            color="muted"
            tracking="tighter"
            transform="uppercase"
          >
            {t("optimizer.maxStepsLabel")}
          </Text>
          <Input
            type="number"
            value={maxStepsInput}
            onChange={(e) => onMaxStepsChange(e.target.value)}
            onKeyDown={onKeyDown}
            className="h-12 text-lg font-mono bg-bpim-bg border-2 border-bpim-border focus:border-bpim-primary"
          />
        </div>
      </Stack>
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
    <Stack asChild gap="lg">
      <div>
        <Text
          as="label"
          size="xs"
          weight="black"
          color="muted"
          tracking="widest"
          transform="uppercase"
        >
          {t("optimizer.datasetLabel")}
        </Text>
        <Button
          variant="unstyled"
          radius="control"
          type="button"
          onClick={() => setPickerOpen(true)}
          borderSide="all"
          borderColor="default"
          surface="background"
          transition="colors"
          hoverBackground="overlay-base"
          display="flex"
          align="center"
          justify="between"
          gap="md"
          paddingX="lg"
          paddingY="comfortable"
          textAlign="left"
          fullWidth
        >
          <Inline asChild align="center" gap="md">
            <Text variant="strong-small">
              {isSelfBest && (
                <History className="h-3.5 w-3.5 text-bpim-primary" />
              )}
              {label}
            </Text>
          </Inline>
          <ChevronRight className="h-4 w-4 shrink-0 text-bpim-subtle" />
        </Button>
        <DatasetPickerDrawer
          open={pickerOpen}
          onOpenChange={setPickerOpen}
          value={datasetVersion}
          onPick={onDatasetVersionChange}
        />
      </div>
    </Stack>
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
    <Stack asChild gap="lg">
      <div>
        <Text
          as="label"
          size="xs"
          weight="black"
          color="muted"
          tracking="widest"
          transform="uppercase"
        >
          {t("optimizer.algorithmLabel")}
        </Text>
        <Inline
          gap="none"
          align="stretch"
          padding="xs"
          surface="background"
          radius="card"
          border="default"
        >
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
            <Button
              variant="unstyled"
              key={mode.id}
              onClick={() =>
                onSearchModeChange(mode.id as "fastest" | "flexible")
              }
              className={cn(
                "",
                searchMode === mode.id ? "ring-1 ring-bpim-border" : "",
              )}
              grow={true}
              paddingY={"md"}
              paddingX={"lg"}
              radius={"lg"}
              textSize={"xs"}
              textWeight={"bold"}
              transition={"all"}
              display={"flex"}
              direction={"column"}
              align={"center"}
              surface={searchMode === mode.id ? "base" : undefined}
              foreground={
                !(searchMode === mode.id)
                  ? "subtle"
                  : searchMode === mode.id
                    ? "primary"
                    : undefined
              }
              shadow={searchMode === mode.id ? "sm" : undefined}
              hoverForeground={!(searchMode === mode.id) ? "text" : undefined}
            >
              <span>{mode.label}</span>
              <Text opacity={60} variant="inherit" size="xs" weight="normal">
                {mode.desc}
              </Text>
            </Button>
          ))}
        </Inline>
        <Text
          variant="inherit"
          as="label"
          className={cn(
            "flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-colors",
            considerCurrentTotalBpi
              ? "border-bpim-primary/40 bg-bpim-primary/5"
              : "border-bpim-border bg-bpim-bg hover:bg-bpim-overlay",
          )}
        >
          <Checkbox
            checked={considerCurrentTotalBpi}
            onCheckedChange={(checked) =>
              onConsiderCurrentTotalBpiChange(checked === true)
            }
            className="sr-only"
          />
          <TrendingUp
            className={cn(
              "h-3.5 w-3.5",
              considerCurrentTotalBpi
                ? "text-bpim-primary"
                : "text-bpim-subtle",
            )}
          />
          <Text variant="inherit" size="xs" weight="bold">
            {t("optimizer.considerCurrentBpiLabel")}
          </Text>
        </Text>
      </div>
    </Stack>
  );
};

const PlayStyleSection = ({
  strategies,
}: {
  strategies: OptimizerFilterGroup<OptimizerStrategy>;
}) => {
  const { t } = useTranslation();
  return (
    <Stack asChild gap="lg">
      <div>
        <Text
          as="label"
          size="xs"
          weight="black"
          color="muted"
          tracking="widest"
          transform="uppercase"
        >
          {t("optimizer.playStyleLabel")}
        </Text>
        <Grid gap="md" columns={1}>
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
            <Text
              variant="inherit"
              as="label"
              key={item.key}
              className={cn(
                "flex items-center gap-3 p-2 rounded-lg border cursor-pointer transition-colors",
                strategies.value.includes(item.key as OptimizerStrategy)
                  ? "border-bpim-primary/40 bg-bpim-primary/5"
                  : "border-bpim-border bg-bpim-bg hover:bg-bpim-overlay",
              )}
            >
              <Checkbox
                checked={strategies.value.includes(
                  item.key as OptimizerStrategy,
                )}
                onCheckedChange={() =>
                  strategies.onToggle(item.key as OptimizerStrategy)
                }
                className="sr-only"
              />
              <item.icon
                className={cn(
                  "h-3.5 w-3.5",
                  strategies.value.includes(item.key as OptimizerStrategy)
                    ? "text-bpim-primary"
                    : "text-bpim-subtle",
                )}
              />
              <Text variant="inherit" size="xs" weight="bold">
                {item.label}
              </Text>
            </Text>
          ))}
        </Grid>
      </div>
    </Stack>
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
    <Stack asChild gap="lg">
      <div>
        <Inline gap="md" align="center">
          <Text
            as="label"
            size="xs"
            weight="black"
            color="muted"
            tracking="widest"
            transform="uppercase"
          >
            {t("optimizer.radarFilterLabel")}
          </Text>
          <Text variant="inherit" size="xs" color="subtle">
            {t("optimizer.radarFilterHint")}
          </Text>
        </Inline>
        <Grid gap="md" columns={2} smColumns={3}>
          {ALL_RADAR_ELEMENTS.map((cat) => {
            const isChecked = radarElements.value.includes(cat);
            const isStrong = strongRadarCategories.includes(cat);
            const isWeak = weakRadarCategories.includes(cat);
            return (
              <Text
                variant="inherit"
                as="label"
                key={cat}
                className={cn(
                  "flex items-center gap-2 p-2 rounded-lg border cursor-pointer transition-colors",
                  isChecked
                    ? "border-bpim-primary/40 bg-bpim-primary/5"
                    : "border-bpim-border bg-bpim-bg hover:bg-bpim-overlay",
                )}
              >
                <Checkbox
                  checked={isChecked}
                  onCheckedChange={() => radarElements.onToggle(cat)}
                  className="sr-only"
                />
                <Text
                  variant="inherit"
                  as="span"
                  className={cn(
                    "text-xs font-bold",
                    isChecked ? "text-bpim-text" : "text-bpim-subtle",
                  )}
                >
                  {RADAR_LABELS[cat]}
                </Text>
                {isStrong && (
                  <Badge className="text-xs h-4 px-1.5 ml-auto bg-bpim-warning/15 text-bpim-warning border border-bpim-warning/30 font-bold">
                    {t("optimizer.strong")}
                  </Badge>
                )}
                {isWeak && !isStrong && (
                  <Badge className="text-xs h-4 px-1.5 ml-auto bg-bpim-info/15 text-bpim-info border border-bpim-info/30 font-bold">
                    {t("optimizer.weak")}
                  </Badge>
                )}
              </Text>
            );
          })}
        </Grid>
      </div>
    </Stack>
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
    <Stack
      shadow="lg"
      gap="3xl"
      radius="prominent"
      border="default"
      surface="base"
      padding="2xl"
    >
      <Inline
        borderSide="bottom"
        paddingBottom="md"
        gap="none"
        align="center"
        justify="between"
        border="default"
      >
        <Inline asChild align="center" gap="md">
          <Text variant="inherit" as="h2" size="sm" weight="bold">
            {t("optimizer.form.settings")}
          </Text>
        </Inline>
        {currentTotalBpi !== null && (
          <Inline
            asChild
            align="center"
            gap="md"
            surface="background"
            paddingX="md"
            paddingY="md"
            radius="full"
          >
            <Text as="div" variant="muted-strong-small">
              {t("optimizer.currentBpiLabel")}:{" "}
              <BpiChip bpi={currentTotalBpi} size="xs" />
            </Text>
          </Inline>
        )}
      </Inline>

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

      <Grid gap="4xl" columns={1} mdColumns={2}>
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

      <Button
        variant="primary"
        size="xl"
        onClick={onSubmit}
        disabled={isLoading || inputError || !targetBpiInput || !maxStepsInput}
        fullWidth
        weight="black"
      >
        {isLoading ? (
          <CircleDashed className="animate-spin" />
        ) : (
          t("optimizer.submit")
        )}
      </Button>
    </Stack>
  );
};

export default OptimizerForm;
