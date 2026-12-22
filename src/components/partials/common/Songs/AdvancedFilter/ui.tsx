"use client";

import { useState } from "react";
import { FilterParamsFrontend } from "@/types/songs/score";

import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

import { useTranslation } from "@/hooks/common/useTranslation";
import BpmSection from "./BpmSection";
import ClearStateSection from "./ClearStateSection";
import DateSection from "./DateSection";
import VersionSection from "./VersionSection";
import RadarSection from "./RadarSection";
import PlayOptionSection from "./PlayOptionSection";
import ScoreFilterSection from "./ScoreFilterSection";
import MissCountSection from "./MissCountSection";
import PlayStateSection from "./PlayStateSection";

const EMPTY_PARAMS: FilterParamsFrontend = {
  bpmMin: undefined,
  bpmMax: undefined,
  isSofran: undefined,
  excludeSofran: undefined,
  since: undefined,
  until: undefined,
  versions: [],
  clearStates: [],
  scoreFilters: [],
  missCountMin: undefined,
  missCountMax: undefined,
  radarCategories: [],
  playOptions: [],
};

interface Props {
  isOpen: boolean;
  onClose: () => void;
  params: FilterParamsFrontend;
  onParamsChange: (params: Partial<FilterParamsFrontend>) => void;
  /** 「プレイ状態」（プレイ済み/未プレイ/すべて）の選択を出す。スコア一覧用 */
  withPlayState?: boolean;
}

interface AdvancedFilterModalBodyProps {
  initialParams: FilterParamsFrontend;
  onApply: (params: FilterParamsFrontend) => void;
  onClose: () => void;
  withPlayState: boolean;
}

const AdvancedFilterModalBody = ({
  initialParams,
  onApply,
  onClose,
  withPlayState,
}: AdvancedFilterModalBodyProps) => {
  const { t } = useTranslation();
  const [localParams, setLocalParams] =
    useState<FilterParamsFrontend>(initialParams);

  const updateLocal = (val: Partial<FilterParamsFrontend>) => {
    setLocalParams((prev) => ({ ...prev, ...val }));
  };

  return (
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title={t("filter.advancedFilter")}
      size="xl"
      height="tall"
      gap={6}
      footer={
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              setLocalParams(
                withPlayState
                  ? { ...EMPTY_PARAMS, isMyPlayed: undefined }
                  : EMPTY_PARAMS,
              )
            }
          >
            {t("filter.reset")}
          </Button>
          <Button size="sm" onClick={() => onApply(localParams)}>
            {t("filter.apply")}
          </Button>
        </>
      }
    >
      {withPlayState && (
        <>
          <PlayStateSection
            isMyPlayed={localParams.isMyPlayed}
            onChange={updateLocal}
          />
          <Separator />
        </>
      )}
      <BpmSection
        bpmMin={localParams.bpmMin}
        bpmMax={localParams.bpmMax}
        isSofran={localParams.isSofran}
        excludeSofran={localParams.excludeSofran}
        withExcludeSofran
        onChange={updateLocal}
      />
      <Separator />
      <ClearStateSection
        clearStates={localParams.clearStates}
        onChange={updateLocal}
      />
      <Separator />
      <DateSection
        since={localParams.since}
        until={localParams.until}
        onChange={updateLocal}
      />
      <Separator />
      <VersionSection versions={localParams.versions} onChange={updateLocal} />
      <Separator />
      <RadarSection
        radarCategories={localParams.radarCategories}
        onChange={updateLocal}
      />
      <Separator />
      <PlayOptionSection
        playOptions={localParams.playOptions}
        onChange={updateLocal}
      />
      <Separator />
      <ScoreFilterSection
        scoreFilters={localParams.scoreFilters}
        onChange={updateLocal}
      />
      <Separator />
      <MissCountSection
        missCountMin={localParams.missCountMin}
        missCountMax={localParams.missCountMax}
        onChange={updateLocal}
      />
    </ResponsiveSheet>
  );
};

const AdvancedFilterModal = ({
  isOpen,
  onClose,
  params,
  onParamsChange,
  withPlayState = false,
}: Props) => {
  if (!isOpen) return null;
  return (
    <AdvancedFilterModalBody
      key={JSON.stringify(params)}
      initialParams={params}
      withPlayState={withPlayState}
      onClose={onClose}
      onApply={(next) => {
        onParamsChange(next);
        onClose();
      }}
    />
  );
};

export default AdvancedFilterModal;
