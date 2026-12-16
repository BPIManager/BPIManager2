import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Pause, Play } from "lucide-react";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Surface from "@/components/ui/complex/layout/surface/surface";
import Grid from "@/components/ui/complex/layout/box/grid";

const REDUCE = "(prefers-reduced-motion: reduce)";
const subscribeReduce = (onChange: () => void) => {
  const mq = window.matchMedia(REDUCE);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
};

type Props = {
  src: string;
  poster: string;
  /** 何が映っているか（読み上げ用） */
  label: string;
  width: number;
  height: number;
  /** 枠の縦横比（既定は動画のまま）。並べるときに揃える */
  aspect?: string;
  className?: string;
};

/**
 * 音のない短い動画を繰り返し流す。画面に見えている間だけ再生し、一時停止できる。
 * 動きを減らす設定では、押すまで最初のフレーム（poster）のまま。スクリプトが動かなくても poster は見える
 */
export default function LoopVideo({
  src,
  poster,
  label,
  width,
  height,
  aspect = `${width} / ${height}`,
  className,
}: Props) {
  const { t } = useTranslation();
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useSyncExternalStore(
    subscribeReduce,
    () => window.matchMedia(REDUCE).matches,
    () => true,
  );
  // 押されるまでは、動きを減らす設定に従う
  const [choice, setChoice] = useState<"auto" | "play" | "pause">("auto");
  const wantPlay = choice === "play" || (choice === "auto" && !reduced);

  // 見えている間だけ再生する（DOM の再生状態を、見え方と選択に合わせる）
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting && wantPlay) void v.play().catch(() => undefined);
        else v.pause();
      },
      { threshold: 0.3 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [wantPlay]);

  return (
    <Surface
      variant="sunken"
      position="relative"
      overflow="hidden"
      className={className}
      style={{ aspectRatio: aspect }}
    >
      <Box asChild h="full" w="full" objectFit="cover" objectPosition="top">
        <video
          ref={ref}
          src={src}
          poster={poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-label={label}
        />
      </Box>
      <Grid
        as="button"
        type="button"
        onClick={() => setChoice(wantPlay ? "pause" : "play")}
        aria-label={
          wantPlay
            ? t("videoAnalysis.intro.pause")
            : t("videoAnalysis.intro.play")
        }
        position="absolute"
        right={2}
        bottom={2}
        h={8}
        w={8}
        placeItems="center"
        rounded="full"
        border
        borderColor="bpim-border"
        bg="bpim-overlay/80"
        tone="default"
        backdropBlur="md"
        transition="colors"
        _hover={{ bg: "bpim-overlay" }}
        _active={{ bg: "bpim-surface-2" }}
        _focusVisible={{
          outline: 2,
          outlineOffset: 2,
          outlineColor: "bpim-primary",
        }}
      >
        {wantPlay ? (
          <Box as={Pause} h={3.5} w={3.5} aria-hidden />
        ) : (
          <Box as={Play} h={3.5} w={3.5} aria-hidden />
        )}
      </Grid>
    </Surface>
  );
}
