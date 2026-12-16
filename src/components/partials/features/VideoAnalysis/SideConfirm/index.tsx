import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Side } from "@/types/videoAnalysis/playback";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";

type Props = {
  side: Side | null;
  preview: ImageBitmap | null;
  onConfirm: (side: Side) => void;
};

/** 画面から判別したプレーサイド（1P/2P）を、フレームを見ながら確かめてもらう（進み具合の欄の中に出す） */
export default function SideConfirm({ side, preview, onConfirm }: Props) {
  const { t, tFormat } = useTranslation();
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    if (preview && c)
      c.getContext("2d")?.drawImage(preview, 0, 0, c.width, c.height);
  }, [preview]);

  return (
    <Grid align="center" gap={6} cols={{ md: "[minmax(0,3fr)_minmax(0,2fr)]" }}>
      <Box asChild aspect="video" w="full" rounded="lg" bg="black">
        <canvas
          ref={canvas}
          width={640}
          height={360}
          aria-label={t("videoAnalysis.side.frame")}
        />
      </Box>
      <Flex minW={0} direction="col" gap={4}>
        <Flex direction="col" gap={1.5}>
          <Text as="h3" fontSize="lg" fontWeight="bold">
            {t("videoAnalysis.side.title")}
          </Text>
          <Text as="p" fontSize="sm" color="bpim-muted">
            {side
              ? tFormat("videoAnalysis.side.detected", { side })
              : t("videoAnalysis.side.unknown")}
          </Text>
        </Flex>
        <Flex wrap="wrap" gap={2}>
          {(["1P", "2P"] as const).map((s) => (
            <Button
              key={s}
              variant={s === (side ?? "1P") ? "default" : "outline"}
              onClick={() => onConfirm(s)}
            >
              {tFormat("videoAnalysis.side.continue", { side: s })}
            </Button>
          ))}
        </Flex>
      </Flex>
    </Grid>
  );
}
