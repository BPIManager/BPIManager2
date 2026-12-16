import { useEffect, useRef, useState } from "react";

/** アップロード前の 1 枚 */
export interface GalleryDraft {
  key: string;
  file: File;
  preview: string;
}

/** 選んだ画像を、プレビュー付きの下書きにする */
export const useGalleryDraft = () => {
  const [drafts, setDrafts] = useState<GalleryDraft[]>([]);
  const run = useRef(0);
  const previews = useRef<string[]>([]);
  const releasePreviews = () => {
    previews.current.forEach((url) => URL.revokeObjectURL(url));
    previews.current = [];
  };

  const select = (files: File[]) => {
    const id = ++run.current;
    releasePreviews();
    const next = files.map((file, i) => ({
      key: `${id}-${i}`,
      file,
      preview: URL.createObjectURL(file),
    }));
    previews.current = next.map((d) => d.preview);
    setDrafts(next);
  };

  const clear = () => {
    releasePreviews();
    setDrafts([]);
  };

  // 閉じずにページを離れたときも、プレビューの URL を手放す
  useEffect(() => {
    const held = previews;
    return () => held.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  return { drafts, select, clear };
};
