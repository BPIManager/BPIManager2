import { renderShareCard } from "@/lib/share/card";
import type {
  ShareCardInput,
  ShareCardKind,
  ShareCardShape,
} from "@/types/share/card";
import { useRenderedImage } from "./useRenderedImage";

interface Card {
  input: ShareCardInput;
  kind: ShareCardKind;
  shape: ShareCardShape;
}

const render = ({ input, kind, shape }: Card) =>
  renderShareCard(input, kind, shape);

/**
 * シェアカードの画像を作り、プレビュー用の URL と一緒に返す。
 *
 * @param input - null の間は作らない
 */
export const useShareCard = (
  input: ShareCardInput | null,
  kind: ShareCardKind,
  shape: ShareCardShape,
) => useRenderedImage<Card>(input && { input, kind, shape }, render);
