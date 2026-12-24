import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { useTranslation } from "@/hooks/common/useTranslation";

interface ListSheetProps {
  title: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** 同じ絞り込みのページへの行き先 */
  href: ComponentProps<typeof Link>["href"];
  /** 画面を読み直さずに URL のクエリだけを変える（今と同じページへ移るとき） */
  shallow?: boolean;
  children: ReactNode;
}

/** 曲の一覧を今の画面の上に重ねて出す面。中の曲から詳細をさらに重ねて開ける */
export default function ListSheet({
  title,
  isOpen,
  onOpenChange,
  href,
  shallow,
  children,
}: ListSheetProps) {
  const { t } = useTranslation();
  return (
    <ResponsiveSheet
      open={isOpen}
      onOpenChange={onOpenChange}
      title={title}
      size="2xl"
      height="tall"
      behind
      padded={false}
      sunken
      gap={0}
      actions={
        <Button asChild variant="ghost" size="sm">
          <Link href={href} shallow={shallow}>
            <ExternalLink />
            {t("dashboard.distribution.openPage")}
          </Link>
        </Button>
      }
    >
      {children}
    </ResponsiveSheet>
  );
}
