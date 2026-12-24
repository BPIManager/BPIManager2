"use client";

import { useState } from "react";
import OptimizerForm from "./ui/OptimizerForm";
import OptimizationStepList from "./ui/OptimizationStepList";
import CreationModeSelect from "./ui/CreationModeSelect";
import OptimizerIntro from "./ui/OptimizerIntro";
import CustomGoalCreator from "./ui/CustomGoal";
import TendencyGoal from "./TendencyGoal";

import BpiOptimizerSkeleton from "./skeleton";
import { Button } from "@/components/ui/button";

import { ArrowLeft, CircleDashed, Save } from "lucide-react";

import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";

import type { BpiOptimizerSectionVM } from "./useBpiOptimizerSection";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";
import TextLink from "@/components/ui/complex/navigation/text-link/text-link";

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
    | "setImportedTargets"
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
  // 傾向から作った目標の名前。取り込んだ曲目が無くなったら使わない
  const [importedName, setImportedName] = useState<string>();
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
    setImportedTargets,
    setIsSingleBpiTargetOpen,
    setMaxStepsInput,
    setSearchMode,
    setTargetBpiInput,
    toggleRadarElement,
    toggleStrategy,
  } = actions;
  return (
    <ResponsiveSheet
      open={isDrawerOpen}
      onOpenChange={setIsDrawerOpen}
      onRequestClose={() => guardNavigation(closeDrawer)}
      title={
        editingMemo
          ? t("optimizer.customGoal.editTitle")
          : t("optimizer.tabs.create")
      }
      size="xl"
      height="tall"
      footer={
        creationMode === "auto" && result ? (
          <Flex w="full" direction="col" gap={2}>
            <Box asChild w="full" gap={2}>
              <Button
                onClick={handleSave}
                disabled={
                  !result.achievable ||
                  result.alreadyAchieved ||
                  isSaving ||
                  savedResult === result
                }
              >
                {isSaving ? (
                  <InlineSpinner icon={CircleDashed} />
                ) : (
                  <Box as={Save} h={4} w={4} />
                )}
                {t("optimizer.customGoal.save")}
              </Button>
            </Box>
            <Text as="p" textAlign="center" textStyle="body" tone="subtle">
              {t("optimizer.customGoal.saveHint")}
            </Text>
          </Flex>
        ) : creationMode === "custom" && customFooterState ? (
          <Flex w="full" direction="col" gap={2}>
            <Box asChild w="full" gap={2}>
              <Button
                onClick={customFooterState.onSave}
                disabled={
                  !customFooterState.canSave || customFooterState.isSaving
                }
              >
                {customFooterState.isSaving && (
                  <InlineSpinner icon={CircleDashed} />
                )}
                {editingMemo
                  ? t("optimizer.customGoal.updateAndClose")
                  : t("optimizer.customGoal.save")}
              </Button>
            </Box>
            {!editingMemo && (
              <Text as="p" textAlign="center" textStyle="body" tone="subtle">
                {t("optimizer.customGoal.saveHint")}
              </Text>
            )}
          </Flex>
        ) : undefined
      }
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
        <Flex direction="col" gap={4}>
          <TextLink
            variant="quiet"
            as="button"
            onClick={() => guardNavigation(() => setCreationMode("select"))}
            align="center"
            gap={1}
            self="start"
            textStyle="body"
            tone="muted"
          >
            <Box as={ArrowLeft} h={3.5} w={3.5} />
            {t("optimizer.customGoal.backToSelect")}
          </TextLink>

          <OptimizerForm
            target={{
              targetBpiInput,
              onTargetBpiChange: setTargetBpiInput,
              maxStepsInput,
              onMaxStepsChange: setMaxStepsInput,
              onKeyDown: handleKeyDown,
              inputError,
            }}
            dataset={{
              datasetVersion,
              onDatasetVersionChange: setDatasetVersion,
            }}
            algorithm={{
              searchMode,
              onSearchModeChange: setSearchMode,
              considerCurrentTotalBpi,
              onConsiderCurrentTotalBpiChange: setConsiderCurrentTotalBpi,
            }}
            strategies={{ value: strategies, onToggle: toggleStrategy }}
            radar={{
              radarElements: {
                value: radarElements,
                onToggle: toggleRadarElement,
              },
              strongRadarCategories,
              weakRadarCategories,
            }}
            currentTotalBpi={currentTotalBpi}
            isLoading={isLoading}
            onSubmit={handleSubmit}
          />

          <div ref={resultRef}>
            {isLoading && <BpiOptimizerSkeleton />}

            {!isLoading && result && <OptimizationStepList result={result} />}
          </div>
        </Flex>
      )}

      {(creationMode === "strongGoal" || creationMode === "weakGoal") && (
        <TendencyGoal
          mode={creationMode === "strongGoal" ? "strong" : "weak"}
          onBack={() => setCreationMode("select")}
          onApply={(targets, name) => {
            setImportedTargets(targets);
            setImportedName(name);
            setCreationMode("custom");
          }}
        />
      )}

      {creationMode === "custom" && (
        <CustomGoalCreator
          currentScores={currentScores}
          initialTargets={importedTargets}
          initialName={state.importedTargets?.length ? importedName : undefined}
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
    </ResponsiveSheet>
  );
};
