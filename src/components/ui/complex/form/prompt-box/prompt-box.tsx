import { Check, Copy } from "lucide-react";

export interface PromptBoxProps {
  /** そのまま AI に送れる文章 */
  text: string;
  /** コピーした直後だけ、印を変える */
  copied?: boolean;
  onCopy: () => void;
  copyLabel: string;
}

/** AI に送る文章の見本。どこを押してもコピーできる */
export default function PromptBox({
  text,
  copied = false,
  onCopy,
  copyLabel,
}: PromptBoxProps) {
  const Icon = copied ? Check : Copy;
  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={`${copyLabel}: ${text}`}
      className="flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg px-3 py-2 text-left text-bpim-text transition-colors duration-200 hover:bg-bpim-surface-2 focus-visible:ring-2 focus-visible:ring-bpim-primary focus-visible:outline-none"
    >
      <span className="min-w-0 text-sm leading-relaxed text-pretty wrap-anywhere">
        {text}
      </span>
      <Icon
        aria-hidden
        className={`mt-0.5 h-4 w-4 shrink-0 ${copied ? "text-bpim-success" : "text-bpim-muted"}`}
      />
    </button>
  );
}
