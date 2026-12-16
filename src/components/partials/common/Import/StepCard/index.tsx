import type { ReactNode } from "react";
import DashCard from "@/components/ui/complex/layout/dash-card/dash-card";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

interface StepCardProps {
  /** 手順番号。省略すると番号バッジを出さない */
  step?: number;
  title: ReactNode;
  children: ReactNode;
}

/** インポート画面の入力・設定・実行を手順ごとの不透明カードにまとめる殻 */
const StepCard = ({ step, title, children }: StepCardProps) => (
  <Flex asChild direction="col" gap={4} p={{ base: 4, md: 6 }}>
    <DashCard as="section">
      <Flex align="center" gap={3}>
        {step !== undefined && (
          <Flex
            as="span"
            h={6}
            w={6}
            shrink={0}
            align="center"
            justify="center"
            rounded="full"
            bg="bpim-primary"
            fontSize="xs"
            fontWeight="black"
            color="white"
          >
            {step}
          </Flex>
        )}
        <Box fontSize="sm" fontWeight="bold" color="bpim-text">
          {title}
        </Box>
      </Flex>
      <Flex direction="col" gap={2}>
        {children}
      </Flex>
    </DashCard>
  </Flex>
);

export default StepCard;
