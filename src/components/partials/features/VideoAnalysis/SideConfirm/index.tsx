import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Side } from "@/types/videoAnalysis/playback";
import Text from "@/components/ui/complex/typography/text";
import { Grid, Stack, Inline } from "@/components/ui/complex/layout/layout";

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
    <Grid mdTemplateColumns="video-three-two" gap="3xl" align="center">
      <canvas
        ref={canvas}
        width={640}
        height={360}
        className="aspect-video w-full rounded-lg bg-black"
        aria-label={t("videoAnalysis.side.frame")}
      />
      <Stack gap="xl" minWidth="0">
        <Stack gap="sm">
          <Text variant="inherit" as="h3" size="lg" weight="bold">
            {t("videoAnalysis.side.title")}
          </Text>
          <Text as="p" variant="muted">
            {side
              ? tFormat("videoAnalysis.side.detected", { side })
              : t("videoAnalysis.side.unknown")}
          </Text>
        </Stack>
        <Inline gap="md" wrap align="stretch">
          {(["1P", "2P"] as const).map((s) => (
            <Button
              key={s}
              variant={s === (side ?? "1P") ? "default" : "outline"}
              onClick={() => onConfirm(s)}
            >
              {tFormat("videoAnalysis.side.continue", { side: s })}
            </Button>
          ))}
        </Inline>
      </Stack>
    </Grid>
  );
}
