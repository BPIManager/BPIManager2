import { ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export interface DisclosureChevronProps {
  /** 開いているときは上を向く */
  open: boolean;
  size?: "sm" | "md";
  className?: string;
}

/** 開閉できる行・ボタンの右端に置く矢印 */
export default function DisclosureChevron({
  open,
  size = "md",
  className,
}: DisclosureChevronProps) {
  return (
    <ChevronDown
      aria-hidden
      className={cn(
        "shrink-0 text-bpim-muted transition-transform duration-200 motion-reduce:transition-none",
        size === "sm" ? "h-3.5 w-3.5" : "h-4 w-4",
        open && "rotate-180",
        className,
      )}
    />
  );
}
