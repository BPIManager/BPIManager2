/* eslint-disable @next/next/no-img-element -- その場で作った blob: の画像なので next/image を通さない */
import { cn } from "@/lib/utils";
import InlineSpinner from "@/components/ui/complex/feedback/inline-spinner/inline-spinner";

export interface ShareCardPreviewProps {
  /** 画像の URL。作り終わるまでは null */
  src: string | null;
  alt: string;
  /** long は横幅いっぱいに出し、縦にスクロールして見る */
  shape: "wide" | "tall" | "long";
  /** 作り直している間。前の画像を薄く残す */
  busy?: boolean;
}

/** シェアする画像のプレビュー。長押しで保存できるよう img で出す */
export default function ShareCardPreview({
  src,
  alt,
  shape,
  busy = false,
}: ShareCardPreviewProps) {
  return (
    <div
      aria-busy={busy}
      className={cn(
        "relative flex w-full justify-center rounded-lg border border-bpim-border bg-bpim-bg",
        shape === "wide" ? "aspect-video" : "h-84",
        shape === "long"
          ? "items-start overflow-y-auto overscroll-contain"
          : "items-center overflow-hidden",
      )}
    >
      {src && (
        <img
          key={src}
          src={src}
          alt={alt}
          className={cn(
            "max-w-full animate-[bpimRiseIn_0.65s_var(--ease-spring)_backwards] object-contain transition-opacity duration-200 motion-reduce:animate-none",
            shape === "tall" ? "h-full" : "w-full",
            shape !== "long" && "max-h-full",
            busy && "opacity-40",
          )}
        />
      )}
      {busy && !src && <InlineSpinner className="self-center" />}
    </div>
  );
}
