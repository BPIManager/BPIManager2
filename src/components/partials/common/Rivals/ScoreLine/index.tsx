import Delta from "@/components/ui/complex/data/delta/delta";
import LampBar from "@/components/ui/complex/iidx/lamp-bar/lamp-bar";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

const f = (val: number | null | undefined, p?: number) => {
  if (val === null || val === undefined || !Number.isFinite(val)) return "---";
  return p !== undefined ? val.toFixed(p) : val.toString();
};

interface ScoreLineProps {
  label: string;
  tone: "primary" | "warning";
  ex: number | null | undefined;
  bpi: number | null | undefined;
  /** 省くとランプを出さない */
  clearState?: string | null;
  /** 差の列を取る。並べる行どうしで揃える */
  withDiff?: boolean;
  /** 値の右に添える差・伸び */
  diff?: { ex?: number | null; bpi?: number | null };
}

/** 1 人分のスコア。列の幅は揃え、自分と相手の値を縦に見比べられるようにする */
const ScoreLine = ({
  label,
  tone,
  ex,
  bpi,
  clearState,
  diff,
  withDiff = false,
}: ScoreLineProps) => (
  <Grid
    cols={
      withDiff ? "[1fr_2.5rem_3.25rem_2.75rem_3.25rem]" : "[1fr_2.5rem_3.25rem]"
    }
    align="center"
    gap={2}
  >
    <Flex align="center" gap={2} minW={0}>
      {clearState !== undefined && (
        <LampBar clearState={clearState} placement="inline" />
      )}
      <Text textStyle="label" truncate tone={tone}>
        {label}
      </Text>
    </Flex>
    <Text textStyle="heading" numeric textAlign="right">
      {f(ex)}
    </Text>
    <Text textStyle="heading" numeric textAlign="right" tone="muted">
      {f(bpi, 2)}
    </Text>
    {withDiff && (
      <>
        <Flex justify="end">
          {diff?.ex != null && Number.isFinite(diff.ex) && (
            <Delta value={diff.ex} />
          )}
        </Flex>
        <Flex justify="end">
          {diff?.bpi != null && Number.isFinite(diff.bpi) && (
            <Delta value={diff.bpi} digits={2} />
          )}
        </Flex>
      </>
    )}
  </Grid>
);

export default ScoreLine;
