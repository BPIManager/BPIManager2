import { v4 as uuidv4 } from "uuid";

const toFile = (blob: Blob): File =>
  new File([blob], `bpim2-result-${uuidv4()}.png`, { type: "image/png" });

/** 画像を端末に保存する */
export function saveImage(blob: Blob): void {
  const file = toFile(blob);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  // クリックの直後に消すと保存が始まらないブラウザがある
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Web Share API で画像と投稿文を共有する。対応していない環境では画像を保存する。
 * @returns 共有シートを閉じただけなら false
 */
export async function shareImage(blob: Blob, text: string): Promise<boolean> {
  const data = { title: "BPIM2 Result", text, files: [toFile(blob)] };
  if (!navigator.canShare?.(data)) {
    saveImage(blob);
    return true;
  }
  try {
    await navigator.share(data);
    return true;
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError")
      return false;
    throw error;
  }
}
