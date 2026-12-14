import { useEffect, useState } from "react";

export function useVideoExampleFrame() {
  const [frame, setFrame] = useState<ImageBitmap | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    async function loadFrame() {
      try {
        const response = await fetch("/videoAnalysis/intro/lanes.webp", { signal: controller.signal });
        if (!response.ok) return;
        const bitmap = await createImageBitmap(await response.blob());
        if (controller.signal.aborted) bitmap.close();
        else setFrame(bitmap);
      } catch {
        // プレビュー素材を読み込めない環境では、フレーム未到着時と同じ表示にする。
      }
    }
    void loadFrame();
    return () => controller.abort();
  }, []);

  return frame;
}
