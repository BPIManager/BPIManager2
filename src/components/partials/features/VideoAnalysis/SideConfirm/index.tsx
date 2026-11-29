import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import type { Side } from "@/types/videoAnalysis/playback";

type Props = { side: Side | null; preview: ImageBitmap | null; onConfirm: (side: Side) => void };

/** 画面から判別したプレーサイド（1P/2P）を、フレームを見ながら確かめてもらう */
export default function SideConfirm({ side, preview, onConfirm }: Props) {
  const { t, tFormat } = useTranslation();
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = canvas.current;
    if (preview && c) c.getContext("2d")?.drawImage(preview, 0, 0, c.width, c.height);
  }, [preview]);

  return (
    <section className="flex flex-col gap-4 rounded-2xl border border-bpim-border bg-bpim-surface p-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-bold">{t("videoAnalysis.side.title")}</h2>
        <p className="text-xs text-bpim-muted">{side ? tFormat("videoAnalysis.side.detected", { side }) : t("videoAnalysis.side.unknown")}</p>
      </div>
      <canvas ref={canvas} width={640} height={360} className="aspect-video w-full max-w-xl rounded-lg bg-black" aria-label={t("videoAnalysis.side.frame")} />
      <div className="flex flex-wrap gap-2">
        {(["1P", "2P"] as const).map((s) => (
          <Button key={s} variant={s === (side ?? "1P") ? "default" : "outline"} onClick={() => onConfirm(s)}>
            {tFormat("videoAnalysis.side.continue", { side: s })}
          </Button>
        ))}
      </div>
    </section>
  );
}
