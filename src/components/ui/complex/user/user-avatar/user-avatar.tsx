import type { ComponentProps } from "react";
import { Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const SIZE = {
  5: "size-5",
  6: "size-6",
  7: "size-7",
  8: "size-8",
  9: "size-9",
  12: "size-12",
  24: "size-24",
  /** スマホでは小さく、md 以上で大きく（カードの顔） */
  fluid: "size-8 md:size-12",
} as const;

export interface UserAvatarProps {
  /** 画像が無いときは頭の 2 文字を出す */
  name?: string | null;
  src?: string | null;
  size?: keyof typeof SIZE;
  frame?: ComponentProps<typeof Avatar>["frame"];
  /** 非公開の人。顔の代わりに鍵を出す */
  locked?: boolean;
  /** 一覧で画面外の画像を後から読む */
  lazy?: boolean;
}

/** 人のアイコン。画像・頭文字・非公開の鍵を出し分ける */
export default function UserAvatar({
  name,
  src,
  size = 8,
  frame = "bordered",
  locked = false,
  lazy = false,
}: UserAvatarProps) {
  const small = typeof size === "number" && size <= 8;
  const box = cn("shrink-0", SIZE[size]);
  if (locked) {
    return (
      <span
        className={cn(
          box,
          "flex items-center justify-center rounded-full bg-bpim-surface-2 text-bpim-muted",
        )}
      >
        <Lock className="size-[42%]" aria-label="非公開" />
      </span>
    );
  }
  return (
    <Avatar frame={frame} className={box}>
      <AvatarImage
        src={src ?? ""}
        alt={name ?? ""}
        loading={lazy ? "lazy" : undefined}
      />
      <AvatarFallback className={cn(small && "text-2xs")}>
        {name?.slice(0, 2)}
      </AvatarFallback>
    </Avatar>
  );
}
