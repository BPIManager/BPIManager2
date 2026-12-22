import { useState } from "react";
import { toBlob } from "html-to-image";
import { v4 as uuidv4 } from "uuid";
import { toast } from "sonner";

const getCssVar = (name: string): string =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/**
 * HTML 要素を PNG 画像に変換し、Web Share API で共有するフック。
 * 共有前にグリッドレイアウトをシングルカラムに縮小し、共有後に元のスタイルを復元する。
 *
 * @returns share 関数（成功時 true を返す）・共有処理中フラグ
 */
export const useShareResult = () => {
  const [isSharing, setIsSharing] = useState(false);

  const share = async (
    element: HTMLElement | null,
    text: string,
    captureWidth = 640,
  ): Promise<boolean> => {
    if (!element) return false;
    setIsSharing(true);

    try {
      const rawHsl = getCssVar("--bpim-bg");
      const backgroundColor = rawHsl ? `hsl(${rawHsl})` : "#0d1117";

      const originalStyle = element.getAttribute("style") ?? "";

      element.style.width = `${captureWidth}px`;
      element.style.maxWidth = `${captureWidth}px`;
      element.style.minWidth = `${captureWidth}px`;

      const gridEls = element.querySelectorAll<HTMLElement>(
        "[class*='lg:grid-cols']",
      );
      const savedGridStyles: { el: HTMLElement; style: string }[] = [];
      gridEls.forEach((el) => {
        savedGridStyles.push({ el, style: el.getAttribute("style") ?? "" });
        el.style.gridTemplateColumns = "1fr";
      });

      const animEls = element.querySelectorAll<HTMLElement>(
        "[data-capture-no-anim]",
      );
      const savedAnimStyles: { el: HTMLElement; style: string }[] = [];
      animEls.forEach((el) => {
        savedAnimStyles.push({ el, style: el.getAttribute("style") ?? "" });
        el.style.animation = "none";
        el.style.transform = "scaleY(1)";
      });

      // html-to-image は cross-origin を含む全 stylesheet の cssRules を読むため SecurityError になる。
       // cssRules getter を空の CSSRuleList を返すようパッチし、後で元に戻す。
      const cssRulesDescriptor = Object.getOwnPropertyDescriptor(
        CSSStyleSheet.prototype,
        "cssRules",
      )!;
      Object.defineProperty(CSSStyleSheet.prototype, "cssRules", {
        get() {
          try {
            return cssRulesDescriptor.get!.call(this);
          } catch {
            return [] as unknown as CSSRuleList;
          }
        },
        configurable: true,
      });

      let blob: Blob | null = null;
      try {
        blob = await toBlob(element, {
          cacheBust: true,
          backgroundColor,
          pixelRatio: 2,
          style: { margin: "0" },
        });
      } finally {
        Object.defineProperty(
          CSSStyleSheet.prototype,
          "cssRules",
          cssRulesDescriptor,
        );
        element.setAttribute("style", originalStyle);
        if (!originalStyle) element.removeAttribute("style");

        savedGridStyles.forEach(({ el, style }) => {
          if (style) el.setAttribute("style", style);
          else el.removeAttribute("style");
        });

        savedAnimStyles.forEach(({ el, style }) => {
          if (style) el.setAttribute("style", style);
          else el.removeAttribute("style");
        });
      }

      if (!blob) throw new Error("Failed to generate image");

      const file = new File([blob], `bpim2-result-${uuidv4()}.png`, {
        type: "image/png",
      });

      const shareData = { title: "BPIM2 Result", text, files: [file] };

      if (navigator.canShare && navigator.canShare(shareData)) {
        await navigator.share(shareData);
        return true;
      }
      // Web Share に対応していない環境では画像を保存する
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = file.name;
      a.click();
      URL.revokeObjectURL(url);
      return true;
    } catch (error) {
      // 共有シートを閉じただけ（キャンセル）は失敗として扱わない
      if (error instanceof DOMException && error.name === "AbortError") {
        return false;
      }
      toast.error("Failed to generate a image");
      return false;
    } finally {
      setIsSharing(false);
    }
  };

  return { share, isSharing };
};
