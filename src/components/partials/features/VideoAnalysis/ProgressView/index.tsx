import { useEffect, useRef } from "react";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Progress } from "@/types/videoAnalysis/playback";
import { useRate } from "./useRate";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

type Props = { progress: Progress | null; label: string };

const clock = (sec: number) => {
  const s = Math.round(sec);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

/** 動画を処理している間の表示: 処理中のフレームの縮小画像、処理したフレーム数、速さ（frame/s）、残り時間の目安 */
export default function ProgressView({ progress, label }: Props) {
  const { t, tFormat } = useTranslation();
  const canvas = useRef<HTMLCanvasElement>(null);
  const done = progress?.done ?? 0;
  const total = progress?.total ?? 0;
  const { fps, etaSec } = useRate(done, total);
  const ratio = total ? Math.min(done / total, 1) : 0;

  // 縮小画像はキャンバスに描く（ImageBitmap は img に直接置けない）
  useEffect(() => {
    const thumb = progress?.thumb;
    const c = canvas.current;
    if (!thumb || !c) return;
    c.getContext("2d")?.drawImage(thumb, 0, 0, c.width, c.height);
    thumb.close();
  }, [progress?.thumb]);

  return (
    <Flex
      direction={{ base: "col", sm: "row" }}
      gap={3}
      align={{ sm: "center" }}
    >
      <Box
        asChild
        aspect="video"
        w="full"
        maxW={80}
        shrink={0}
        rounded="lg"
        bg="black"
      >
        <canvas
          ref={canvas}
          width={320}
          height={180}
          aria-label={t("videoAnalysis.progress.thumbnail")}
        />
      </Box>
      <Flex minW={0} flex={1} direction="col" gap={2}>
        <Text as="p" fontSize="xs" color="bpim-muted">
          {label}
        </Text>
        <Box h={1.5} overflow="hidden" rounded="full" bg="bpim-surface-2">
          <Box
            h="full"
            origin="left"
            bg="bpim-primary"
            transition="transform"
            duration={200}
            _motionReduce={{ transition: "none" }}
            style={{ transform: `scaleX(${ratio})` }}
          />
        </Box>
        <Grid as="dl" cols={3} gap={2}>
          <Flex direction="col" gap={0.5}>
            <Text as="dt" fontSize="xs" color="bpim-muted">
              {t("videoAnalysis.progress.frames")}
            </Text>
            <Text
              as="dd"
              fontFamily="mono"
              fontSize="sm"
              fontWeight="bold"
              tabularNums
            >
              {done} / {total || "?"}
            </Text>
          </Flex>
          <Flex direction="col" gap={0.5}>
            <Text as="dt" fontSize="xs" color="bpim-muted">
              {t("videoAnalysis.progress.speed")}
            </Text>
            <Text
              as="dd"
              fontFamily="mono"
              fontSize="sm"
              fontWeight="bold"
              tabularNums
            >
              {fps
                ? `${Math.round(fps)} frame/s`
                : t("videoAnalysis.progress.measuring")}
            </Text>
          </Flex>
          <Flex direction="col" gap={0.5}>
            <Text as="dt" fontSize="xs" color="bpim-muted">
              {t("videoAnalysis.progress.remaining")}
            </Text>
            <Text
              as="dd"
              fontFamily="mono"
              fontSize="sm"
              fontWeight="bold"
              tabularNums
            >
              {etaSec !== null
                ? tFormat("videoAnalysis.progress.eta", { t: clock(etaSec) })
                : t("videoAnalysis.progress.measuring")}
            </Text>
          </Flex>
        </Grid>
      </Flex>
    </Flex>
  );
}
