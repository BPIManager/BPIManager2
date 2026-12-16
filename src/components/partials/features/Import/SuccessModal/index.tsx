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
import { useTranslation } from "@/hooks/common/useTranslation";
import ResultModalShell from "../ResultModalShell";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
          <Box
            asChild
            w="full"
            bg="bpim-primary"
            fontWeight="black"
            color="bpim-text"
            transition="all"
            _hover={{ bg: "bpim-primary" }}
            _active={{ scale: 95 }}
          >
            <Button
              size="lg"
              onClick={() =>
                router.push(
                  `/users/${fbUser?.uid}/logs/${version}/${result.batchId}`,
                )
              }
            >
              {t("import.success.viewLog")}
            </Button>
          </Box>

          <Box
            asChild
            w="full"
            borderColor="bpim-border"
            color="bpim-muted"
            fontWeight="bold"
            _hover={{ bg: "bpim-overlay/50", color: "bpim-text" }}
          >
            <Button
              variant="outline"
              size="lg"
              onClick={() => router.push("/my")}
            >
              {t("import.success.viewAllScores")}
            </Button>
          </Box>

          <Box asChild color="bpim-muted" _hover={{ color: "bpim-text" }}>
            <Button variant="ghost" onClick={onClose}>
              {t("common.close")}
            </Button>
          </Box>
        </>
      }
    >
      {result.newTotalBpi !== undefined && (
        <Flex w="full" direction="col" gap={4} py={2}>
          <Text fontSize="2xs" fontWeight="black" color="bpim-muted">
            {t("import.success.bpiChange")}
          </Text>

          <Flex align="center" justify="center" gap={6}>
            {result.previousTotalBpi !== undefined && (
              <Text
                fontFamily="mono"
                fontSize="xl"
                fontWeight="bold"
                color="bpim-subtle"
              >
                {result.previousTotalBpi.toFixed(2)}
              </Text>
            )}

            <Box asChild color="bpim-subtle">
              <ChevronRight size={20} />
            </Box>

            <Text
              fontFamily="mono"
              fontSize="4xl"
              fontWeight="black"
              color="bpim-text"
              tabularNums
              leading="none"
            >
              {displayBpi.toFixed(2)}
            </Text>
          </Flex>

          <Flex justify="center">
            <Flex
              asChild
              align="center"
              gap={1.5}
              rounded="full"
              px={4}
              py={1}
              borderStyle="none"
              fontWeight="black"
              fontSize="xs"
              bg={
                !isImproved && !isUnchanged
                  ? "bpim-danger/10"
                  : isUnchanged
                    ? "slate-500/10"
                    : isImproved
                      ? "green-500/10"
                      : undefined
              }
              color={
                !isImproved && !isUnchanged
                  ? "bpim-danger"
                  : isUnchanged
                    ? "bpim-muted"
                    : isImproved
                      ? "bpim-success"
                      : undefined
              }
            >
              <Badge variant="outline">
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
            </Flex>
          </Flex>
        </Flex>
      )}
    </ResultModalShell>
  );
};

export default ImportSuccessModal;
