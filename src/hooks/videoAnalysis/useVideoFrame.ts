import { useEffect, useState } from "react";
import { ALL_FORMATS, BlobSource, Input, VideoSampleSink } from "mediabunny";

/**
 * 動画の時刻 timeMs のフレーム。解析・書き出しと同じく、フレームの時刻（タイムスタンプ）で取る。
 * 可変フレームレートの録画では、video 要素のシークだと別のフレームになるため
 */
export function useVideoFrame(file: File, timeMs: number): ImageBitmap | null {
  const [sink, setSink] = useState<{ file: File; sink: VideoSampleSink } | null>(null);
  const [frame, setFrame] = useState<ImageBitmap | null>(null);

  useEffect(() => {
    let alive = true;
    const input = new Input({ source: new BlobSource(file), formats: ALL_FORMATS });
    input
      .getPrimaryVideoTrack()
      .then((track) => {
        if (alive && track) setSink({ file, sink: new VideoSampleSink(track) });
      })
      .catch(() => {});
    return () => {
      alive = false;
      input.dispose();
    };
  }, [file]);

  useEffect(() => {
    if (!sink || sink.file !== file) return;
    let alive = true;
    // 動画を閉じた後に届いた取得は、取り消されたものとして捨てる
    sink.sink
      .getSample(timeMs / 1000)
      .then(async (sample) => {
        if (!sample) return;
        try {
          if (!alive) return;
          const bmp = await createImageBitmap(sample.toCanvasImageSource());
          if (alive)
            setFrame((prev) => {
              if (prev !== bmp) prev?.close();
              return bmp;
            });
          else bmp.close();
        } finally {
          sample.close();
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [sink, file, timeMs]);

  return frame;
}
