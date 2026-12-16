import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Side } from "@/types/videoAnalysis/playback";
import Flex from "@/components/ui/complex/layout/box/flex";
import Grid from "@/components/ui/complex/layout/box/grid";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
      <Surface asChild variant="media" aspect="video" w="full">
        <canvas
          ref={canvas}
          width={640}
          height={360}
          aria-label={t("videoAnalysis.side.frame")}
        />
      </Surface>
      <Flex minW={0} direction="col" gap={4}>
        <Flex direction="col" gap={1.5}>
          <Text as="h3" textStyle="title">
            {t("videoAnalysis.side.title")}
          </Text>
          <Text as="p" textStyle="lead" tone="muted">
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
