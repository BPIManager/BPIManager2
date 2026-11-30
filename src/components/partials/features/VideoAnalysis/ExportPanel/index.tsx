import { useState } from "react";
import { useErrorText } from "@/hooks/videoAnalysis/useErrorText";
import { useExportVideo } from "@/hooks/videoAnalysis/useExportVideo";
import type { ClipOptions, ExportOptions } from "@/types/videoAnalysis/export";
import type { PlaybackResult } from "@/types/videoAnalysis/playback";
import type { ScanResult } from "@/types/videoAnalysis/video";
import ExportPanelView from "./ui";

const DEFAULT_OPTIONS: ExportOptions = {
  marks: { miss: true, good: true, great: true, timing: true },
  layers: { stats: true, keyLabels: true, emptyPoor: true, summary: true },
  claps: true,
  clapVolume: 0.6,
  clapOffsetMs: 0,
};

const DEFAULT_CLIP: ClipOptions = { good: false, padMs: 1500, rate: 0.5 };

type Props = { file: File; scan: ScanResult; result: PlaybackResult };

/** 印とハンドクラップを付けた動画・ミス集の書き出し */
export default function ExportPanel({ file, scan, result }: Props) {
  const [options, setOptions] = useState<ExportOptions>(DEFAULT_OPTIONS);
  const [clip, setClip] = useState<ClipOptions>(DEFAULT_CLIP);
  const { state, start, cancel } = useExportVideo(file, scan, result);
  const errorText = useErrorText();
  return (
    <ExportPanelView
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
  );
}
