"use client";

import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { LordiconAnimation } from "@/components/ui/lordicon-animation";
import { type TowerImportResult } from "@/hooks/import/useIidxTowerImport";
import { useTranslation } from "@/hooks/common/useTranslation";
import ResultModalShell from "../ResultModalShell";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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
          <Button
            variant="primary"
            size="lg"
            transition="all"
            activeScale="sm"
            onClick={() => router.push("/")}
            fullWidth
            weight="black"
          >
            {t("import.towerSuccess.backToDashboard")}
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
      <Stack
        borderColor="muted"
        marginY="md"
        borderSide="y"
        gap="xl"
        fullWidth
        paddingY="md"
      >
        <Text
          as="span"
          variant="inherit"
          size="10px"
          weight="black"
          tracking="display"
          color="muted"
          transform="uppercase"
        >
          {t("import.towerSuccess.notesImported")}
        </Text>

        <Inline gap="4xl" align="center" justify="center">
          <Stack gap="xs" align="center">
            <Text variant="inherit" size="xs" weight="bold" color="subtle">
              {t("import.towerSuccess.keys")}
            </Text>
            <Text
              variant="inherit"
              size="3xl"
              weight="black"
              color="text"
              leading="none"
              family="mono"
              tabular
            >
              +{result.addedKeyCount.toLocaleString()}
            </Text>
          </Stack>

          <Stack gap="xs" align="center">
            <Text variant="inherit" size="xs" weight="bold" color="subtle">
              {t("import.towerSuccess.scratch")}
            </Text>
            <Text
              variant="inherit"
              size="3xl"
              weight="black"
              color="text"
              leading="none"
              family="mono"
              tabular
            >
              +{result.addedScratchCount.toLocaleString()}
            </Text>
          </Stack>
        </Inline>
      </Stack>
    </ResultModalShell>
  );
};

export default TowerImportSuccessModal;
