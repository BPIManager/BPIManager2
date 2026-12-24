import type { ReactNode } from "react";
import { clickableProps } from "@/utils/common/clickableProps";
import DifficultyChip from "@/components/ui/complex/iidx/difficulty-chip/difficulty-chip";
import LampBar from "@/components/ui/complex/iidx/lamp-bar/lamp-bar";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";
import type { Tone } from "@/components/ui/complex/layout/box/typography";

export interface CompactSongRowValue {
  label: ReactNode;
  value: ReactNode;
  /** 値の色。見出しは常に控えめな色 */
  tone?: Tone;
  /** 並び順を決めている値。大きく出す */
  lead?: boolean;
}

interface CompactSongRowProps {
  title: string;
  difficulty: string;
  /** 難易度の札の横に出す文字。省くと ☆レベル */
  sub?: ReactNode;
  difficultyLevel?: string | number | null;
  /** 左端の線の色に使うクリアランプ */
  clearState?: string | null;
  /** ランプの代わりに左端の線を塗る色 */
  accent?: "warning";
  /** 曲名の左に置く順位・アバター等 */
  leading?: ReactNode;
  /** 右に並べる値（EX・BPI・あと何点等） */
  values: CompactSongRowValue[];
  onClick: () => void;
}

/** カードの中に詰めて並べる 1 曲の行。左端にランプの線、右に値を並べる */
export default function CompactSongRow({
  title,
  difficulty,
  sub,
  difficultyLevel,
  clearState,
  accent,
  leading,
  values,
  onClick,
}: CompactSongRowProps) {
  return (
    <Surface
      {...clickableProps(onClick)}
      variant="divided"
      interactive
      display="flex"
      position="relative"
      align="center"
      justify="between"
      gap={3}
      pad="md"
      padL="lg"
    >
      <LampBar clearState={clearState} accent={accent} />
      <Flex flex={1} align="center" gap={3} minW={0}>
        {leading}
        <Flex direction="col" gap={0.5} minW={0}>
          <Text truncate textStyle="heading" tone="default">
            {title}
          </Text>
          <Flex align="center" gap={1.5} minW={0}>
            <DifficultyChip difficulty={difficulty} shape="tag">
              {difficulty.charAt(0).toUpperCase()}
            </DifficultyChip>
            <Text truncate textStyle="label" tone="muted">
              {sub ?? (difficultyLevel != null ? `☆${difficultyLevel}` : null)}
            </Text>
          </Flex>
        </Flex>
      </Flex>
      <Flex shrink={0} align="center" gap={4} numeric>
        {values.map((v, i) => (
          <Flex key={i} direction="col" align="end">
            <Text textStyle="label" tone="subtle">
              {v.label}
            </Text>
            <Text
              textStyle={v.lead ? "title" : "heading"}
              tone={v.tone ?? "default"}
            >
              {v.value}
            </Text>
          </Flex>
        ))}
      </Flex>
    </Surface>
  );
}
