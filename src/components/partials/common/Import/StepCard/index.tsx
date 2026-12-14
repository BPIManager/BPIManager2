import type { ReactNode } from "react";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface StepCardProps {
  /** 手順番号。省略すると番号バッジを出さない */
  step?: number;
  title: ReactNode;
  children: ReactNode;
}

/** インポート画面の入力・設定・実行を手順ごとの不透明カードにまとめる殻 */
const StepCard = ({ step, title, children }: StepCardProps) => (
  <Stack asChild gap="xl">
    <section className="rounded-2xl border border-bpim-border bg-bpim-surface p-4 md:p-6">
      <Inline gap="lg" align="center">
        {step !== undefined && (
          <Inline asChild align="center" justify="center" radius="full">
            <Text
              width="6"
              className="h-6 bg-bpim-primary"
              variant="inherit"
              size="xs"
              weight="black"
              color="white"
              noShrink
            >
              {step}
            </Text>
          </Inline>
        )}
        <Text as="div" variant="strong">
          {title}
        </Text>
      </Inline>
      <Stack gap="md">{children}</Stack>
    </section>
  </Stack>
);

export default StepCard;
