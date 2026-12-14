"use client";

import OptimizerForm from "./ui/OptimizerForm";
import OptimizationStepList from "./ui/OptimizationStepList";
import CreationModeSelect from "./ui/CreationModeSelect";
import OptimizerIntro from "./ui/OptimizerIntro";
import CustomGoalCreator from "./ui/CustomGoal";

import BpiOptimizerSkeleton from "./skeleton";
import { Button } from "@/components/ui/button";

import { ArrowLeft, CircleDashed, Save, X } from "lucide-react";

import {
  Drawer,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";

import type { BpiOptimizerSectionVM } from "./useBpiOptimizerSection";
import { Stack } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

export interface OptimizerCreateDrawerProps {
  state: Pick<
    BpiOptimizerSectionVM,
    | "considerCurrentTotalBpi"
    | "creationMode"
    | "currentScores"
    | "currentTotalBpi"
    | "customFooterState"
    | "datasetVersion"
    | "editingMemo"
    | "importedTargets"
    | "inputError"
    | "isDatasetApplying"
    | "isDrawerOpen"
    | "isLoading"
    | "isSaving"
    | "maxStepsInput"
    | "radarElements"
    | "result"
    | "resultRef"
    | "savedResult"
    | "searchMode"
    | "strategies"
    | "strongRadarCategories"
    | "t"
    | "targetBpiInput"
    | "weakRadarCategories"
  >;
  actions: Pick<
    BpiOptimizerSectionVM,
    | "closeDrawer"
    | "guardNavigation"
    | "handleKeyDown"
    | "handleSave"
    | "handleSubmit"
    | "resetCustomCreationState"
    | "setConsiderCurrentTotalBpi"
    | "setCreationMode"
    | "setCustomFooterState"
    | "setDatasetVersion"
    | "setIsCustomDirty"
    | "setIsDatasetPickerOpen"
    | "setIsDrawerOpen"
    | "setIsImportModalOpen"
    | "setIsSingleBpiTargetOpen"
    | "setMaxStepsInput"
    | "setSearchMode"
    | "setTargetBpiInput"
    | "toggleRadarElement"
    | "toggleStrategy"
  >;
}

/** 目標作成のドロワー（作成モード選択・自動/カスタム作成・データセット適用）。 */
export const OptimizerCreateDrawer = ({
  state,
  actions,
}: OptimizerCreateDrawerProps) => {
  const {
    considerCurrentTotalBpi,
    creationMode,
    currentScores,
    currentTotalBpi,
    customFooterState,
    datasetVersion,
    editingMemo,
    importedTargets,
    inputError,
    isDatasetApplying,
    isDrawerOpen,
    isLoading,
    isSaving,
    maxStepsInput,
    radarElements,
    result,
    resultRef,
    savedResult,
    searchMode,
    strategies,
    strongRadarCategories,
    t,
    targetBpiInput,
    weakRadarCategories,
  } = state;
  const {
    closeDrawer,
    guardNavigation,
    handleKeyDown,
    handleSave,
    handleSubmit,
    resetCustomCreationState,
    setConsiderCurrentTotalBpi,
    setCreationMode,
    setCustomFooterState,
    setDatasetVersion,
    setIsCustomDirty,
    setIsDatasetPickerOpen,
    setIsDrawerOpen,
    setIsImportModalOpen,
    setIsSingleBpiTargetOpen,
    setMaxStepsInput,
    setSearchMode,
    setTargetBpiInput,
    toggleRadarElement,
    toggleStrategy,
  } = actions;
  return (
    <Drawer
      open={isDrawerOpen}
      onOpenChange={(open) => {
        if (open) {
          setIsDrawerOpen(true);
          return;
        }
        guardNavigation(closeDrawer);
      }}
      dismissible={false}
    >
      <DrawerContent>
        <DrawerHeader className="flex-row items-center justify-between">
          <DrawerTitle>
            {editingMemo
              ? t("optimizer.customGoal.editTitle")
              : t("optimizer.tabs.create")}
          </DrawerTitle>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => guardNavigation(closeDrawer)}
            aria-label={t("optimizer.customGoal.cancel")}
          >
            <X className="h-4 w-4" />
          </Button>
        </DrawerHeader>

        <Stack
          paddingBottom="4xl"
          gap="xl"
          minHeight="0"
          scrollable
          paddingX="xl"
        >
          {creationMode === "select" && (
            <>
              <CreationModeSelect
                onSelect={setCreationMode}
                onImportClick={() => setIsImportModalOpen(true)}
                onSelfBestSetClick={() => setIsDatasetPickerOpen(true)}
                isSelfBestSetLoading={isDatasetApplying}
                onSingleBpiTargetClick={() => setIsSingleBpiTargetOpen(true)}
              />
              <OptimizerIntro />
            </>
          )}

          {creationMode === "auto" && (
            <Stack gap="xl">
              <Button
                variant="unstyled"
                onClick={() => guardNavigation(() => setCreationMode("select"))}
                self="start"
                textSize="xs"
                foreground="muted"
                hoverForeground="text"
                display="flex"
                align="center"
                gap="xs"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                {t("optimizer.customGoal.backToSelect")}
              </Button>

              <OptimizerForm
                targetBpiInput={targetBpiInput}
                onTargetBpiChange={setTargetBpiInput}
                maxStepsInput={maxStepsInput}
                onMaxStepsChange={setMaxStepsInput}
                searchMode={searchMode}
                onSearchModeChange={setSearchMode}
                onKeyDown={handleKeyDown}
                onSubmit={handleSubmit}
                inputError={inputError}
                isLoading={isLoading}
                strategies={{ value: strategies, onToggle: toggleStrategy }}
                radarElements={{
                  value: radarElements,
                  onToggle: toggleRadarElement,
                }}
                strongRadarCategories={strongRadarCategories}
                weakRadarCategories={weakRadarCategories}
                currentTotalBpi={currentTotalBpi}
                considerCurrentTotalBpi={considerCurrentTotalBpi}
                onConsiderCurrentTotalBpiChange={setConsiderCurrentTotalBpi}
                datasetVersion={datasetVersion}
                onDatasetVersionChange={setDatasetVersion}
              />

              <div ref={resultRef}>
                {isLoading && <BpiOptimizerSkeleton />}

                {!isLoading && result && (
                  <OptimizationStepList result={result} />
                )}
              </div>
            </Stack>
          )}

          {creationMode === "custom" && (
            <CustomGoalCreator
              currentScores={currentScores}
              initialTargets={importedTargets}
              editingMemo={editingMemo}
              onDirtyChange={setIsCustomDirty}
              onBack={() =>
                guardNavigation(() => {
                  setCreationMode("select");
                  resetCustomCreationState();
                })
              }
              onSaved={closeDrawer}
              onFooterStateChange={setCustomFooterState}
            />
          )}
        </Stack>

        {creationMode === "auto" && result && (
          <DrawerFooter className="border-t border-bpim-border pt-4">
            <Button
              onClick={handleSave}
              disabled={
                !result.achievable ||
                result.alreadyAchieved ||
                isSaving ||
                savedResult === result
              }
              gap="md"
              fullWidth
            >
              {isSaving ? (
                <CircleDashed className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {t("optimizer.customGoal.save")}
            </Button>
            <Text
              variant="inherit"
              as="p"
              size="xs"
              color="subtle"
              align="center"
            >
              {t("optimizer.customGoal.saveHint")}
            </Text>
          </DrawerFooter>
        )}

        {creationMode === "custom" && customFooterState && (
          <DrawerFooter className="border-t border-bpim-border pt-4">
            <Button
              onClick={customFooterState.onSave}
              disabled={
                !customFooterState.canSave || customFooterState.isSaving
              }
              gap="md"
              fullWidth
            >
              {customFooterState.isSaving && (
                <CircleDashed className="h-4 w-4 animate-spin" />
              )}
              {editingMemo
                ? t("optimizer.customGoal.updateAndClose")
                : t("optimizer.customGoal.save")}
            </Button>
            {!editingMemo && (
              <Text
                variant="inherit"
                as="p"
                size="xs"
                color="subtle"
                align="center"
              >
                {t("optimizer.customGoal.saveHint")}
              </Text>
            )}
          </DrawerFooter>
        )}
      </DrawerContent>
    </Drawer>
  );
};
