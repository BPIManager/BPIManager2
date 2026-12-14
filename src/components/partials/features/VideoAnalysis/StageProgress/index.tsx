import type { ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Progress, Stage } from "@/types/videoAnalysis/playback";
import { cn } from "@/lib/utils";
import ProgressView from "../ProgressView";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack, Grid } from "@/components/ui/complex/layout/layout";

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
    <Stack asChild gap="3xl">
      <section
        className="rounded-2xl border border-bpim-border bg-bpim-surface p-4 sm:p-6"
        aria-live="polite"
      >
        <Inline gap="xl" align="baseline" justify="between" minWidth="0">
          <Text
            variant="inherit"
            as="h2"
            size="base"
            weight="bold"
            minWidth="0"
            truncate
          >
            {fileName}
          </Text>
          <Text variant="supporting" family="mono" noShrink tabular>
            {Math.max(current, 0) + 1} / {STEPS.length}
          </Text>
        </Inline>
        <Grid asChild columns={5} gap="md">
          <ol>
            {STEPS.map((s, i) => {
              const done = i < current;
              const active = i === current;
              return (
                <Stack asChild gap="md">
                  <li
                    key={s}
                    className="min-w-0"
                    aria-current={active ? "step" : undefined}
                  >
                    <Text
                      variant="inherit"
                      as="span"
                      className={cn(
                        "h-1 rounded-full",
                        done
                          ? "bg-bpim-primary"
                          : active
                            ? "bg-bpim-primary/60"
                            : "bg-bpim-surface-2",
                      )}
                    />
                    <Text
                      as="span"
                      variant="inherit"
                      hidden
                      smDisplay="block"
                      size="xs"
                      weight={active ? "bold" : undefined}
                      color={active ? "text" : done ? "muted" : "subtle"}
                    >
                      {t(`videoAnalysis.stage.${s}`)}
                    </Text>
                  </li>
                </Stack>
              );
            })}
          </ol>
        </Grid>
        {children ?? (
          <Stack gap="xl">
            <Inline asChild align="center" gap="md">
              <Text variant="inherit" as="p" size="sm" weight="bold">
                <Loader2
                  className="h-4 w-4 animate-spin text-bpim-primary motion-reduce:animate-none"
                  aria-hidden
                />
                {current >= 0 && t(`videoAnalysis.stage.${STEPS[current]!}`)}
              </Text>
            </Inline>
            {stage === "scan" && (
              <ProgressView
                progress={progress}
                label={t("videoAnalysis.progress.scan")}
              />
            )}
          </Stack>
        )}
      </section>
    </Stack>
  );
}
