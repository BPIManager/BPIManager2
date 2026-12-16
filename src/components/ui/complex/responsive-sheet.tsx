import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useIsDesktop } from "@/hooks/common/useMediaQuery";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

export interface ResponsiveSheetProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 開くボタン。asChild で渡すので 1 つの要素にする */
  trigger?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  /** 見出しの下に固定で置くもの（絞り込み等）。本文と一緒にはスクロールしない */
  headerExtra?: ReactNode;
  /** 下に固定で置く操作（保存・閉じる等） */
  footer?: ReactNode;
  /** PC での幅 */
  size?: "sm" | "md" | "lg" | "xl";
  /** tall は中身の量にかかわらず高さを 85svh に固定する（一覧・検索結果向け） */
  height?: "auto" | "tall";
  /** 本文の余白・並べ方を変えるとき */
  bodyClassName?: string;
  children: ReactNode;
}

const SIZE = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-2xl",
} as const;

/**
 * 中身を見せる・操作するための別の面。スマホ（md 未満）は下から出る Drawer、PC は中央の Dialog。
 * はい/いいえの確認には ActionConfirmDialog を使う。
 */
export default function ResponsiveSheet({
  open,
  onOpenChange,
  trigger,
  title,
  description,
  headerExtra,
  footer,
  size = "md",
  height = "auto",
  bodyClassName,
  children,
}: ResponsiveSheetProps) {
  const isDesktop = useIsDesktop();
  const tall = height === "tall";
  const body = (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-4",
        bodyClassName,
      )}
    >
      {children}
    </div>
  );
  const foot = footer && (
    <div className="flex flex-col-reverse gap-2 border-t border-bpim-border p-4 sm:flex-row sm:justify-end">
      {footer}
    </div>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent
          className={cn(
            "flex max-h-[85svh] flex-col gap-0 p-0",
            SIZE[size],
            tall && "h-[85svh]",
          )}
        >
          <DialogHeader className="flex flex-col gap-1 border-b border-bpim-border p-4 pr-12">
            <DialogTitle className="text-base font-bold">{title}</DialogTitle>
            {description && (
              <DialogDescription className="text-xs leading-relaxed text-bpim-muted">
                {description}
              </DialogDescription>
            )}
            {headerExtra}
          </DialogHeader>
          {body}
          {foot}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={onOpenChange}>
      {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
      <DrawerContent className={cn("max-h-[85svh]", tall && "h-[85svh]")}>
        <DrawerHeader className="flex flex-col gap-1 border-b border-bpim-border p-4 text-left">
          <DrawerTitle className="text-base font-bold">{title}</DrawerTitle>
          {description && (
            <DrawerDescription className="text-xs leading-relaxed text-bpim-muted">
              {description}
            </DrawerDescription>
          )}
          {headerExtra}
        </DrawerHeader>
        {body}
        {foot}
      </DrawerContent>
    </Drawer>
  );
}
