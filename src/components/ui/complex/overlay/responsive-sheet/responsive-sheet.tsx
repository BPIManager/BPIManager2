import type { ReactNode } from "react";
import { ChevronLeft, XIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useIsDesktop } from "@/hooks/common/useMediaQuery";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerHandle,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer";

export interface ResponsiveSheetProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 開くボタン。asChild で渡すので 1 つの要素にする */
  trigger?: ReactNode;
  title: ReactNode;
  /** 見出しを読み上げ専用にする（headerExtra で独自の見出しを出すとき） */
  hideTitle?: boolean;
  /** 見出しの前に置くアイコン（lucide を h-5 w-5 で） */
  icon?: ReactNode;
  description?: ReactNode;
  /** 渡すと見出しの左に戻るボタンを出す（手順を進む面） */
  onBack?: () => void;
  /** 見出しの右に置く操作（保存・編集等） */
  actions?: ReactNode;
  /** 見出しの下に固定で置くもの（絞り込み等）。本文と一緒にはスクロールしない */
  headerExtra?: ReactNode;
  /** 下に固定で置く操作（保存・閉じる等） */
  footer?: ReactNode;
  /** PC での幅 */
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  /** false にすると閉じるボタン・外側のクリック・Esc・スワイプで閉じなくなる（処理中など） */
  dismissible?: boolean;
  /** 閉じる前に確かめたいとき（未保存の確認等）。閉じる操作はすべてこれを呼び、閉じるかは呼び出し側が決める */
  onRequestClose?: () => void;
  /** tall は中身の量にかかわらず高さを固定する（PC 85svh・スマホ 92svh。一覧・検索結果向け） */
  height?: "auto" | "tall";
  /** 別の面（ドロワー・ダイアログ）の上に重ねて開くとき */
  stacked?: boolean;
  /** 中からさらに別の面を開くとき。重なりの一段奥に置き、上に開いた面との間を暗くする */
  behind?: boolean;
  /** 本文の子どうしの間隔 */
  gap?: 0 | 2 | 4 | 6;
  /** false にすると本文の内側の余白をなくす（一覧を端まで広げるとき） */
  padded?: boolean;
  /** 本文の地をページと同じ色にする（カードを並べるとき） */
  sunken?: boolean;
  /** スマホで、つまみと閉じるボタンを出す（引いて開く面のように、閉じ方も手で示すとき） */
  grabber?: boolean;
  children: ReactNode;
}

const SIZE = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-lg",
  xl: "sm:max-w-2xl",
  "2xl": "sm:max-w-4xl",
} as const;

const GAP = { 0: "gap-0", 2: "gap-2", 4: "gap-4", 6: "gap-6" } as const;

/**
 * 中身を見せる・操作するための別の面。スマホ（md 未満）は下から出る Drawer、PC は中央の Dialog。
 * はい/いいえの確認には ActionConfirmDialog を使う。
 */
export default function ResponsiveSheet({
  open,
  onOpenChange,
  trigger,
  title,
  hideTitle = false,
  icon,
  description,
  onBack,
  actions,
  headerExtra,
  footer,
  size = "md",
  height = "auto",
  dismissible = true,
  onRequestClose,
  stacked = false,
  behind = false,
  gap = 4,
  padded = true,
  sunken = false,
  grabber = false,
  children,
}: ResponsiveSheetProps) {
  const isDesktop = useIsDesktop();
  const tall = height === "tall";
  const Title = isDesktop ? DialogTitle : DrawerTitle;
  const Description = isDesktop ? DialogDescription : DrawerDescription;
  // Drawer は閉じるボタンを持たないので、確認してから閉じる面にだけ自前で出す
  const showOwnClose =
    !isDesktop && dismissible && (!!onRequestClose || grabber);

  const handleOpenChange = (next: boolean) => {
    if (!next && onRequestClose) onRequestClose();
    else onOpenChange?.(next);
  };

  const header = (
    <div
      className={cn(
        "flex shrink-0 flex-col gap-2 border-b border-bpim-border p-4 text-left",
        isDesktop && dismissible && "pr-12",
      )}
    >
      <div
        className={cn(
          "flex items-center gap-2",
          hideTitle && !onBack && !actions && "sr-only",
        )}
      >
        {onBack && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onBack}
            aria-label="戻る"
          >
            <ChevronLeft />
          </Button>
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Title
            className={cn(
              "flex items-center gap-2 text-base font-bold",
              hideTitle && "sr-only",
            )}
          >
            {icon}
            {title}
          </Title>
          {description && (
            <Description className="text-xs leading-relaxed text-bpim-muted">
              {description}
            </Description>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 items-center gap-2">{actions}</div>
        )}
        {showOwnClose && (
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={() => handleOpenChange(false)}
            aria-label="閉じる"
          >
            <XIcon />
          </Button>
        )}
      </div>
      {headerExtra}
    </div>
  );
  const body = (
    <div
      className={cn(
        "flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain",
        GAP[gap],
        padded && "p-4",
        sunken && "bg-bpim-bg",
      )}
    >
      {children}
    </div>
  );
  const foot = footer && (
    <div className="flex shrink-0 flex-col-reverse gap-2 border-t border-bpim-border p-4 sm:flex-row sm:justify-end">
      {footer}
    </div>
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
        <DialogContent
          showCloseButton={dismissible}
          onInteractOutside={(e) => !dismissible && e.preventDefault()}
          onEscapeKeyDown={(e) => !dismissible && e.preventDefault()}
          className={cn(
            "flex max-h-[85svh] flex-col gap-0 overflow-hidden p-0",
            SIZE[size],
            tall && "h-[85svh]",
            stacked && "z-1012",
            behind && "z-1002",
          )}
          overlayClassName={behind ? "z-1000" : undefined}
        >
          {header}
          {body}
          {foot}
        </DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer
      open={open}
      onOpenChange={handleOpenChange}
      dismissible={dismissible && !onRequestClose}
    >
      {trigger && <DrawerTrigger asChild>{trigger}</DrawerTrigger>}
      <DrawerContent
        tall={tall}
        className={cn(
          stacked && "z-1012",
          grabber && "data-[vaul-drawer-direction=bottom]:rounded-t-3xl",
        )}
        overlayClassName={stacked ? "z-1010" : undefined}
      >
        {grabber && <DrawerHandle />}
        {header}
        {body}
        {foot}
      </DrawerContent>
    </Drawer>
  );
}
