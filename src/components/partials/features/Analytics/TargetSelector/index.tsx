"use client";

import { AlertCircle } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { AnalyticsTarget } from "@/types/analytics";
import { useTargetSelector } from "@/hooks/analytics/useTargetSelector";
import {
  KindStep,
  ArenaRankStep,
  SelfVersionPickStep,
  TopRankerAreaStep,
  VersionPickStep,
} from "./ui";
import RivalPickStep from "./RivalPickStep";
import { useScoredVersions } from "@/hooks/scores/useScoredVersions";
import { ARENA_DATA_VERSIONS } from "@/hooks/analytics/useTargetSelector";
import { TOP_RANKER_VERSIONS } from "@/constants/iidx/topRankerAreas";
import { versionTitles } from "@/constants/iidx/versionTitles";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface TargetSelectorModalProps {
  isOpen: boolean;
  current: AnalyticsTarget | null;
  onSelect: (target: AnalyticsTarget) => void;
  onClose: () => void;
}

const TargetSelectorModal = ({
  isOpen,
  current,
  onSelect,
  onClose,
}: TargetSelectorModalProps) => {
  const { t } = useTranslation();
  const {
    step,
    setStep,
    selectedKind,
    selectedArenaRank,
    selectedSelfVersion,
    selectedTopRankerArea,
    kindOptions,
    stepTitle,
    backStep,
    pendingKind,
    handleVersionPick,
    handleKindClick,
    handleRivalPick,
    handleArenaRankPick,
    pendingParam,
    handleSelfVersionPick,
    handleTopRankerAreaPick,
  } = useTargetSelector({ isOpen, current, onSelect, onClose });
  const { versions: rivalVersions } = useScoredVersions(
    pendingKind === "rival" ? pendingParam : undefined,
  );

  return (
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={(o) => !o && onClose()}
      title={stepTitle[step]}
      onBack={backStep[step] ? () => setStep(backStep[step]!) : undefined}
      size="lg"
      height="tall"
      padded={false}
    >
      <Flex minH={0} direction="col" overflowY="auto" p={2}>
        <Flex mt={2} direction="col" gap={3}>
          {step === "kind" && (
            <KindStep
              kindOptions={kindOptions}
              selectedKind={selectedKind}
              onKindClick={handleKindClick}
            />
          )}

          {step === "rival-pick" && (
            <RivalPickStep onSelect={handleRivalPick} />
          )}

          {step === "arena-rank" && (
            <>
              <ArenaRankStep
                selected={selectedArenaRank}
                onSelect={handleArenaRankPick}
              />
              <Flex
                gap={3}
                rounded="xl"
                border
                borderColor="yellow-500/20"
                bg="yellow-500/5"
                p={4}
              >
                <Box
                  as={AlertCircle}
                  h={5}
                  w={5}
                  shrink={0}
                  color="yellow-500/80"
                />
                <Text as="p" fontSize="xs" leading="relaxed" color="bpim-muted">
                  <Text
                    as="strong"
                    display="block"
                    mb={0.5}
                    color="yellow-500/90"
                    fontWeight="bold"
                  >
                    {t("common.note")}
                  </Text>
                  {t("analytics.arenaWarning")}
                </Text>
              </Flex>
            </>
          )}

          {step === "self-version-pick" && (
            <>
              <Text as="p" fontSize="xs" color="bpim-muted">
                {t("analytics.selfVersionNote")}
              </Text>
              <SelfVersionPickStep
                selected={selectedSelfVersion}
                onSelect={handleSelfVersionPick}
              />
            </>
          )}

          {step === "version-pick" && (
            <VersionPickStep
              versions={[...versionTitles].sort(
                (a, b) =>
                  (b.num === "INF" ? -1 : Number(b.num)) -
                  (a.num === "INF" ? -1 : Number(a.num)),
              )}
              availableVersions={
                pendingKind === "rival"
                  ? rivalVersions
                  : pendingKind === "arena"
                    ? ARENA_DATA_VERSIONS
                    : pendingKind === "top-ranker"
                      ? [...TOP_RANKER_VERSIONS]
                      : undefined
              }
              onSelect={handleVersionPick}
            />
          )}

          {step === "top-ranker-area" && (
            <>
              <TopRankerAreaStep
                selected={selectedTopRankerArea}
                onSelect={handleTopRankerAreaPick}
              />
            </>
          )}
        </Flex>
      </Flex>
    </ResponsiveSheet>
  );
};

export default TargetSelectorModal;
