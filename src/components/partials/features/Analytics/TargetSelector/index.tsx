"use client";

import { AlertCircle, ChevronLeft } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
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
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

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
    <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        placement="bottom-sheet"
        disableScrollWrapper
        className="flex flex-col p-0 overflow-hidden"
      >
        <DialogHeader className="border-b p-4 flex flex-row items-center justify-between space-y-0">
          <Inline gap="md" align="center" minWidth="0">
            {backStep[step] && (
              <Button
                variant="ghost"
                size="icon"
                foreground="muted"
                hoverForeground="text"
                height="8"
                width="8"
                noShrink
                aria-label={t("common.back")}
                onClick={() => setStep(backStep[step]!)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
            )}
            <DialogTitle className="flex items-center gap-2 text-bpim-text">
              {stepTitle[step]}
            </DialogTitle>
          </Inline>
        </DialogHeader>

        <Stack
          scrollbar="custom"
          gap="none"
          minHeight="0"
          scrollable
          padding="md"
        >
          <Stack gap="lg" marginTop="md">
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
                <Inline
                  borderColor="yellow-faint"
                  background="yellow-faint"
                  gap="lg"
                  align="stretch"
                  radius="card"
                  border="default"
                  padding="xl"
                >
                  <AlertCircle className="h-5 w-5 shrink-0 text-yellow-500/80" />
                  <Text as="p" variant="field-hint" leading="relaxed">
                    <Text
                      as="strong"
                      variant="inherit"
                      display="block"
                      marginBottom="micro"
                      color="yellow-500/90"
                      weight="bold"
                    >
                      {t("common.note")}
                    </Text>
                    {t("analytics.arenaWarning")}
                  </Text>
                </Inline>
              </>
            )}

            {step === "self-version-pick" && (
              <>
                <Text as="p" variant="supporting">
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
          </Stack>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

export default TargetSelectorModal;
