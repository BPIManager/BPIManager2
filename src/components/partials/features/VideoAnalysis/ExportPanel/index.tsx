import { useMemo, useState } from "react";
import { Film } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useErrorText } from "@/hooks/videoAnalysis/useErrorText";
import { useExportVideo } from "@/hooks/videoAnalysis/useExportVideo";
import type { FrameTune } from "@/lib/videoAnalysis/export/tune";
import type { ClipOptions, ExportOptions } from "@/types/videoAnalysis/export";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { ScanResult } from "@/types/videoAnalysis/video";
import FrameTuner from "./FrameTuner";
import StatsPlacer from "./StatsPlacer";
import ExportPanelView from "./ui";

const DEFAULT_OPTIONS: ExportOptions = {
  marks: { miss: true, good: true, great: true, timing: true },
  layers: {
    stats: true,
    laneHitErrors: false,
    keyLabels: true,
    emptyPoor: true,
    summary: true,
  },
  claps: true,
  clapVolume: 0.6,
  clapOffsetMs: 0,
  statsRect: null,
};

const DEFAULT_CLIP: ClipOptions = { good: false, padMs: 1500, rate: 0.5 };

type Props = { file: File; scan: ScanResult; result: PlaybackResult };

/**
 * 印とハンドクラップを付けた動画・ミス集の書き出し。ボタンを押すとモーダルで設定を開く。
 * 設定と書き出しの状態はこのボタンの側で持つので、モーダルを閉じても書き出しは続き、進み具合はボタンに出る
 */
export default function ExportPanel({ file, scan, result }: Props) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<ExportOptions>(DEFAULT_OPTIONS);
  const [clip, setClip] = useState<ClipOptions>(DEFAULT_CLIP);
  // 落ちてくる枠の位置。手で合わせた値は、その解析結果（譜面を選び直す前）にだけ使う
  const auto = useMemo<FrameTune>(
    () => ({
      judgeLead: result.mapping.judgeLead,
      speeds: result.mapping.speeds,
    }),
    [result.mapping],
  );
  const [tuned, setTuned] = useState<{
    base: FrameTune;
    value: FrameTune;
  } | null>(null);
  const tune = tuned?.base === auto ? tuned.value : auto;
  const tunedResult = useMemo(
    () =>
      tune === auto
        ? result
        : { ...result, mapping: { ...result.mapping, ...tune } },
    [result, tune, auto],
  );
  const { state, start, cancel } = useExportVideo(file, scan, tunedResult);
  const errorText = useErrorText();
  const progress =
    state.status === "running" && state.progress
      ? Math.round(
          (state.progress.done / Math.max(1, state.progress.total)) * 100,
        )
      : null;
  return (
    <ResponsiveSheet
      open={open}
      onOpenChange={setOpen}
      title={t("videoAnalysis.export.title")}
      size="2xl"
      height="tall"
      trigger={
        <Button>
          <Film aria-hidden />
          {state.status === "running"
            ? `${t("videoAnalysis.export.running")}${progress !== null ? ` ${progress}%` : ""}`
            : state.status === "done"
              ? t("videoAnalysis.export.ready")
              : t("videoAnalysis.export.open")}
        </Button>
      }
    >
      <ExportPanelView
        tuner={
          <FrameTuner
            file={file}
            scan={scan}
            result={tunedResult}
            auto={auto}
            tune={tune}
            onTune={(value) => setTuned({ base: auto, value })}
            disabled={state.status === "running"}
          />
        }
        placer={
          <StatsPlacer
            file={file}
            scan={scan}
            result={result}
            value={options.statsRect}
            onChange={(statsRect) => setOptions((o) => ({ ...o, statsRect }))}
            disabled={state.status === "running" || !options.layers.stats}
          />
        }
        options={options}
        onOptions={setOptions}
        clip={clip}
        onClip={setClip}
        state={state}
        errorText={errorText}
        onFull={() => void start(options, null)}
        onClips={() => void start(options, clip)}
        onCancel={cancel}
      />
    </ResponsiveSheet>
  );
}
