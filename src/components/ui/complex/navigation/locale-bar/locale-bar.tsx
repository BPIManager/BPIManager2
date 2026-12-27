import type { Ref } from "react";
import { Languages, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface LocaleBarOption {
  value: string;
  label: string;
}

export interface LocaleBarProps {
  ref?: Ref<HTMLDivElement>;
  /** false にすると下へ隠れる */
  open: boolean;
  /** 言語名の上に「Select your language」の吹き出しを出す */
  showHint: boolean;
  options: readonly LocaleBarOption[];
  onSelect: (value: string) => void;
  onClose: () => void;
}

const TAP =
  "min-h-11 cursor-pointer text-bpim-text transition-colors outline-none hover:text-bpim-primary focus-visible:ring-2 focus-visible:ring-bpim-primary";

/** 画面の下端に留める言語選択の帯。まだ言語が決まっていない人に見せるので、文言は訳さず英語で書く */
export default function LocaleBar({
  ref,
  open,
  showHint,
  options,
  onSelect,
  onClose,
}: LocaleBarProps) {
  return (
    <div
      ref={ref}
      role="region"
      aria-label="Language"
      className={cn(
        "fixed inset-x-0 bottom-0 z-999 flex min-h-13 items-center border-t border-bpim-border bg-bpim-bg/80 pr-2 pb-[env(safe-area-inset-bottom)] pl-4 backdrop-blur-md transition-[translate,visibility] duration-300 starting:translate-y-full motion-reduce:transition-none md:min-h-14 md:justify-end md:gap-1 md:px-8 lg:px-16",
        !open && "invisible translate-y-full",
      )}
    >
      <Languages
        aria-hidden="true"
        className="mr-1.5 h-4.5 w-4.5 shrink-0 text-bpim-muted"
      />
      <div className="relative flex flex-1 justify-between md:flex-none md:gap-1">
        <span
          className={cn(
            "pointer-events-none absolute bottom-full left-1/2 mb-4 -translate-x-1/2 rounded-lg bg-bpim-text px-4 py-3 text-sm leading-none font-bold whitespace-nowrap text-bpim-bg transition-[opacity,translate] duration-200 after:absolute after:top-full after:left-1/2 after:-translate-x-1/2 after:border-7 after:border-b-0 after:border-transparent after:border-t-bpim-text motion-reduce:transition-none",
            !showHint && "translate-y-2 opacity-0",
          )}
        >
          Select your language
        </span>
        {options.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            lang={value}
            onClick={() => onSelect(value)}
            className={cn(
              TAP,
              "rounded-lg px-2 text-xs font-bold whitespace-nowrap md:px-3.5 md:text-sm",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className={cn(
          TAP,
          "grid w-11 place-items-center rounded-lg text-bpim-muted",
        )}
      >
        <X aria-hidden="true" className="h-4.5 w-4.5" />
      </button>
    </div>
  );
}
