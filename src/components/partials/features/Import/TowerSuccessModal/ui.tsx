"use client";

import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import { type TowerImportResult } from "@/hooks/import/useIidxTowerImport";
import { useTranslation } from "@/hooks/common/useTranslation";
import ResultModalShell from "../ResultModalShell";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  result: TowerImportResult | null;
  onClose: () => void;
}

const TowerImportSuccessModal = ({ result, onClose }: Props) => {
  const router = useRouter();
  const { t } = useTranslation();

  if (!result) return null;

  return (
    <ResultModalShell
      showFireworks
      icon={
        <LordiconAnimation
          src="/lottie/trending-up.json"
          trigger="loop"
          colorToken="primary"
        />
      }
      title={t("import.towerSuccess.title")}
      subtitle={`${result.upsertedCount} ${t("import.towerSuccess.updated")}`}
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
            <Button size="lg" onClick={() => router.push("/")}>
              {t("import.towerSuccess.backToDashboard")}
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
      <Flex
        w="full"
        direction="col"
        gap={4}
        py={2}
        borderT
        borderB
        borderColor="bpim-border/50"
        my={2}
      >
        <Text fontSize="2xs" fontWeight="black" color="bpim-muted">
          {t("import.towerSuccess.notesImported")}
        </Text>

        <Flex align="center" justify="center" gap={8}>
          <Flex direction="col" align="center" gap={1}>
            <Text fontSize="xs" fontWeight="bold" color="bpim-subtle">
              {t("import.towerSuccess.keys")}
            </Text>
            <Text
              fontFamily="mono"
              fontSize="3xl"
              fontWeight="black"
              color="bpim-text"
              tabularNums
              leading="none"
            >
              +{result.addedKeyCount.toLocaleString()}
            </Text>
          </Flex>

          <Flex direction="col" align="center" gap={1}>
            <Text fontSize="xs" fontWeight="bold" color="bpim-subtle">
              {t("import.towerSuccess.scratch")}
            </Text>
            <Text
              fontFamily="mono"
              fontSize="3xl"
              fontWeight="black"
              color="bpim-text"
              tabularNums
              leading="none"
            >
              +{result.addedScratchCount.toLocaleString()}
            </Text>
          </Flex>
        </Flex>
      </Flex>
    </ResultModalShell>
  );
};

export default TowerImportSuccessModal;
