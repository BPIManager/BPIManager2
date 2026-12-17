import type { ReactNode } from "react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

type Props = {
  label: ReactNode;
  /** 名前の横に置く補足（？ アイコン等） */
  help?: ReactNode;
  /** 0〜1 */
  rate: number;
  /** 円の下に添える内訳 */
  children?: ReactNode;
};

/** 円周 100 の半径。strokeDasharray にそのまま百分率を渡せる */
const R = 100 / (2 * Math.PI);

/** 割合を円で見せる。真ん中に百分率を出す */
export default function RateRing({ label, help, rate, children }: Props) {
  const percent = Math.max(0, Math.min(1, rate)) * 100;
  return (
    <Flex direction="col" align="center" gap={1} minW={28} shrink={0} textAlign="center">
      <Flex align="center" justify="center" gap={1}>
        <Text textStyle="bodyStrong" textWrap="nowrap">
          {label}
        </Text>
        {help}
      </Flex>
      <Box position="relative" w={24} h={24}>
        <svg viewBox="0 0 36 36" width="100%" height="100%" aria-hidden>
          <Box asChild stroke="bpim-border">
            <circle cx="18" cy="18" r={R} fill="none" strokeWidth="3.5" />
          </Box>
          <Box asChild stroke="bpim-primary">
            <circle cx="18" cy="18" r={R} fill="none" strokeWidth="3.5" strokeDasharray={`${percent} 100`} transform="rotate(-90 18 18)" />
          </Box>
        </svg>
        <Flex position="absolute" inset={0} align="center" justify="center">
          <Text textStyle="strong" numeric>
            {percent.toFixed(1)}%
          </Text>
        </Flex>
      </Box>
      {children}
    </Flex>
  );
}
