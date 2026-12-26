import { useEffect, useState } from "react";

interface RenderedImage {
  key: string;
  blob: Blob | null;
  url: string | null;
}

/**
 * 画像を作り、プレビュー用の URL と一緒に返す。
 *
 * @param input - 描く内容（JSON にできる値）。null の間は作らない
 * @param render - 描く関数。毎回同じものを渡す
 * @returns 作り直している間 isRendering が true。前の画像は url に残る
 */
export function useRenderedImage<T>(
  input: T | null,
  render: (input: T) => Promise<Blob | null>,
) {
  const [image, setImage] = useState<RenderedImage | null>(null);
  const key = input === null ? null : JSON.stringify(input);

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    render(JSON.parse(key) as T)
      .catch(() => null)
      .then((blob) => {
        if (cancelled) return;
        setImage({ key, blob, url: blob && URL.createObjectURL(blob) });
      });
    return () => {
      cancelled = true;
    };
  }, [key, render]);

  const url = image?.url;
  useEffect(() => {
    if (!url) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  const isCurrent = image !== null && image.key === key;
  return {
    url: image?.url ?? null,
    blob: isCurrent ? image.blob : null,
    isRendering: key !== null && !isCurrent,
    isError: isCurrent && image.blob === null,
  };
}
