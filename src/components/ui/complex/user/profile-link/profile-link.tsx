import type { ElementType, ReactNode } from "react";
import { cn } from "@/lib/utils";
import TextLink, {
  type TextLinkProps,
} from "@/components/ui/complex/navigation/text-link/text-link";

export type ProfileLinkProps<T extends ElementType = "a"> = Omit<
  TextLinkProps<T>,
  "children"
> & {
  label: string;
  /** 前に置く印（X・YouTube 等） */
  icon?: ReactNode;
  /** 後ろに置く印（外部リンクの矢印） */
  trailing?: ReactNode;
  /** スマホでは印だけの丸いボタンにする。名前は読み上げにだけ残す */
  compact?: boolean;
};

/**
 * プロフィールの帯に並べる外部リンク。スマホで横に詰まらないよう、compact なら印だけにする
 */
export default function ProfileLink<T extends ElementType = "a">({
  label,
  icon,
  trailing,
  compact = false,
  className,
  ...props
}: ProfileLinkProps<T>) {
  return (
    <TextLink
      {...(props as TextLinkProps<T>)}
      className={cn(
        "gap-1 [&_svg]:size-3.5 [&_svg]:shrink-0",
        compact &&
          "max-md:size-8 max-md:justify-center max-md:rounded-full max-md:bg-bpim-text/10 max-md:[&_svg]:size-4",
        className,
      )}
    >
      {icon}
      <span className={cn("min-w-0 truncate", compact && "max-md:sr-only")}>
        {label}
      </span>
      {trailing && (
        <span aria-hidden className={cn("flex", compact && "max-md:hidden")}>
          {trailing}
        </span>
      )}
    </TextLink>
  );
}
