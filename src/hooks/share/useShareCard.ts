import { useEffect, useState } from "react";
import { renderShareCard } from "@/lib/share/card";
import type {
  ShareCardInput,
  ShareCardKind,
  ShareCardShape,
} from "@/types/share/card";

interface RenderedCard {
  key: string;
  blob: Blob | null;
  url: string | null;
}

/**
 * シェアカードの画像を作り、プレビュー用の URL と一緒に返す。
 *
 * @param input - null の間は作らない
 * @returns 作り直している間 isRendering が true。前の画像は url に残る
 */
export function useShareCard(
  input: ShareCardInput | null,
  kind: ShareCardKind,
  shape: ShareCardShape,
) {
  const [card, setCard] = useState<RenderedCard | null>(null);
  const key = input ? JSON.stringify([kind, shape, input]) : null;

  useEffect(() => {
    if (!key) return;
    let cancelled = false;
    const [cardKind, cardShape, cardInput] = JSON.parse(key) as [
      ShareCardKind,
      ShareCardShape,
      ShareCardInput,
    ];
    renderShareCard(cardInput, cardKind, cardShape)
      .catch(() => null)
      .then((blob) => {
        if (cancelled) return;
        setCard({ key, blob, url: blob && URL.createObjectURL(blob) });
      });
    return () => {
      cancelled = true;
    };
  }, [key]);

  const url = card?.url;
  useEffect(() => {
    if (!url) return;
    return () => URL.revokeObjectURL(url);
  }, [url]);

  const isCurrent = card !== null && card.key === key;
  return {
    url: card?.url ?? null,
    blob: isCurrent ? card.blob : null,
    isRendering: key !== null && !isCurrent,
    isError: isCurrent && card.blob === null,
  };
}
