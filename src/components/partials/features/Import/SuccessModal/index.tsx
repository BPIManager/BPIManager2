"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  ScrollText,
  ChevronRight,
  TrendingUp,
  TrendingDown,
  Minus,
} from "lucide-react";
import { useUser } from "@/contexts/users/UserContext";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import ResultModalShell from "../ResultModalShell";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

interface Props {
  result: {
    batchId: string;
    updatedCount: number;
    newTotalBpi?: number;
    previousTotalBpi?: number;
  } | null;
  version: string;
  onClose: () => void;
}

const ImportSuccessModal = ({ result, version, onClose }: Props) => {
  const router = useRouter();
  const { fbUser } = useUser();
  const { t } = useTranslation();
  const [displayBpi, setDisplayBpi] = useState(0);

  useEffect(() => {
    if (result?.newTotalBpi) {
      const end = result.newTotalBpi;
      const duration = 1000;
      const startTime = performance.now();

      const updateCount = (currentTime: number) => {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);

        const easeInOutCubic = (t: number) =>
          t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

        const currentValue = end * easeInOutCubic(progress);

        setDisplayBpi(currentValue);
        if (progress < 1) requestAnimationFrame(updateCount);
      };
      requestAnimationFrame(updateCount);
    }
  }, [result?.newTotalBpi]);

  if (!result) return null;

  const bpiDiff = (result.newTotalBpi || 0) - (result.previousTotalBpi || 0);
  const isImproved = bpiDiff > 0;
  const isUnchanged = bpiDiff === 0;

  return (
    <ResultModalShell
      showFireworks={isImproved}
      icon={
        isImproved ? (
          <LordiconAnimation
            src="/lottie/trending-up.json"
            trigger="loop"
            colorToken="primary"
          />
        ) : (
          <ScrollText size={32} />
        )
      }
      title={t("import.success.title")}
      subtitle={`${result.updatedCount} ${t("import.success.updatedCount")}`}
      actions={
        <>
          <Button
            variant="primary"
            size="lg"
            transition="all"
            activeScale="sm"
            onClick={() =>
              router.push(
                `/users/${fbUser?.uid}/logs/${version}/${result.batchId}`,
              )
            }
            fullWidth
            weight="black"
          >
            {t("import.success.viewLog")}
          </Button>

          <Button
            variant="outline"
            size="lg"
            borderColor="default"
            foreground="muted"
            hoverBackground="overlay-muted"
            hoverForeground="text"
            onClick={() => router.push("/my")}
            fullWidth
            weight="bold"
          >
            {t("import.success.viewAllScores")}
          </Button>

          <Button
            variant="ghost"
            foreground="muted"
            hoverForeground="text"
            onClick={onClose}
          >
            {t("common.close")}
          </Button>
        </>
      }
    >
      {result.newTotalBpi !== undefined && (
        <Stack gap="xl" fullWidth paddingY="md">
          <Text
            as="span"
            variant="inherit"
            size="10px"
            weight="black"
            tracking="display"
            color="muted"
            transform="uppercase"
          >
            {t("import.success.bpiChange")}
          </Text>

          <Inline gap="3xl" align="center" justify="center">
            {result.previousTotalBpi !== undefined && (
              <Text
                variant="inherit"
                size="xl"
                weight="bold"
                color="subtle"
                family="mono"
              >
                {result.previousTotalBpi.toFixed(2)}
              </Text>
            )}

            <ChevronRight size={20} className="text-bpim-subtle" />

            <Text
              variant="inherit"
              size="4xl"
              weight="black"
              color="text"
              leading="none"
              family="mono"
              tabular
            >
              {displayBpi.toFixed(2)}
            </Text>
          </Inline>

          <Inline gap="none" align="stretch" justify="center">
            <Badge
              variant="outline"
              className={cn(
                "flex items-center gap-1.5 rounded-full px-4 py-1 border-none font-black text-xs tracking-widest",
                isImproved && "bg-green-500/10 text-bpim-success",
                isUnchanged && "bg-slate-500/10 text-bpim-muted",
                !isImproved &&
                  !isUnchanged &&
                  "bg-bpim-danger/10 text-bpim-danger",
              )}
            >
              {isImproved ? (
                <TrendingUp size={14} />
              ) : isUnchanged ? (
                <Minus size={14} />
              ) : (
                <TrendingDown size={14} />
              )}
              <span>
                {isImproved
                  ? t("import.success.bpiRise")
                  : isUnchanged
                    ? t("import.success.bpiUnchanged")
                    : t("import.success.bpiFall")}{" "}
                : {bpiDiff > 0 ? "+" : ""}
                {bpiDiff.toFixed(2)}
              </span>
            </Badge>
          </Inline>
        </Stack>
      )}
    </ResultModalShell>
  );
};

export default ImportSuccessModal;
