import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Progress, Stage } from "@/types/videoAnalysis/playback";
import ProgressView from "../ProgressView";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const STEPS = [
  "layout",
  "confirm",
  "scan",
  "chart",
  "analyze",
] as const satisfies readonly Stage[];

type Props = {
  stage: Stage;
  progress: Progress | null;
  fileName: string;
  children?: ReactNode;
};

/**
 * 解析の進み具合。手順を横に並べ、いまの手順の中身（プレーサイドの確認・動画を読んでいる様子）をその下に出す。
 * children はいまの手順で答えてもらう欄（プレーサイドの確認）
 */
export default function StageProgress({
  stage,
  progress,
  fileName,
  children,
}: Props) {
  const { t } = useTranslation();
  const current = STEPS.findIndex((s) => s === stage);
  return (
    <Flex asChild direction="col" gap={6} p={{ base: 4, sm: 6 }}>
      <DashCard as="section" aria-live="polite">
        <Flex minW={0} align="baseline" justify="between" gap={4}>
          <Text as="h2" minW={0} truncate fontSize="base" fontWeight="bold">
            {fileName}
          </Text>
          <Text
            shrink={0}
            fontFamily="mono"
            fontSize="xs"
            color="bpim-muted"
            tabularNums
          >
            {Math.max(current, 0) + 1} / {STEPS.length}
          </Text>
        </Flex>
        <Grid as="ol" cols={5} gap={2}>
          {STEPS.map((s, i) => {
            const done = i < current;
            const active = i === current;
            return (
              <Flex
                as="li"
                key={s}
                minW={0}
                direction="col"
                gap={2}
                aria-current={active ? "step" : undefined}
              >
                <Text
                  h={1}
                  rounded="full"
                  bg={
                    done
                      ? "bpim-primary"
                      : active
                        ? "bpim-primary/60"
                        : "bpim-surface-2"
                  }
                />
                <Text
                  display={{ base: "hidden", sm: "block" }}
                  fontSize="xs"
                  fontWeight={active ? "bold" : done ? undefined : undefined}
                  color={
                    active ? "bpim-text" : done ? "bpim-muted" : "bpim-subtle"
                  }
                >
                  {t(`videoAnalysis.stage.${s}`)}
                </Text>
              </Flex>
            );
          })}
        </Grid>
        {children ?? (
          <Flex direction="col" gap={4}>
            <Flex as="p" align="center" gap={2} fontSize="sm" fontWeight="bold">
              <Box
                as={Loader2}
                h={4}
                w={4}
                animate="spin"
                color="bpim-primary"
                _motionReduce={{ animate: "none" }}
                aria-hidden
              />
              {current >= 0 && t(`videoAnalysis.stage.${STEPS[current]!}`)}
            </Flex>
            {stage === "scan" && (
              <ProgressView
                progress={progress}
                label={t("videoAnalysis.progress.scan")}
              />
            )}
          </Flex>
        )}
      </DashCard>
    </Flex>
  );
}
