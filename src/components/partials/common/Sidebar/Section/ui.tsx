import { ReactNode } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";

interface SidebarSectionProps {
  label: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** サイドバーが展開表示中かどうか。折りたたみ時はホバーするまでトリガーを隠す */
  expanded: boolean;
  badge?: ReactNode;
  children: ReactNode;
}

/**
 * サイドバーの折りたたみ可能なメニューセクション(スコア/ライバル/分析/ベータ/情報)を
 * 共通化したもの。開閉状態は呼び出し側で管理し、中身の項目はchildrenで渡す。
 */
const SidebarSection = ({
  label,
  isOpen,
  onOpenChange,
  expanded,
  badge,
  children,
}: SidebarSectionProps) => (
  <Collapsible open={isOpen} onOpenChange={onOpenChange} className="w-full">
    <CollapsibleTrigger asChild>
      <Button
        variant="ghost"
        size="sm"
        className={cn(
          "data-[state=open]:bg-transparent",
          !expanded && "group-hover/sidebar:flex",
        )}
        fullWidth={true}
        justify={"start"}
        gap={"lg"}
        paddingX={"lg"}
        foreground={"muted"}
        hoverBackground={"overlay-muted"}
        hoverForeground={"text"}
        display={!expanded ? "hidden" : undefined}
      >
        {isOpen ? (
          <ChevronDown className="h-5 w-5 shrink-0" />
        ) : (
          <ChevronRight className="h-5 w-5 shrink-0" />
        )}
        <Text variant="inherit" size="xs" weight="bold" tracking="wider">
          {label}
        </Text>
        {badge}
      </Button>
    </CollapsibleTrigger>
    <CollapsibleContent
      className={cn(
        "mt-1 flex flex-col gap-1",
        expanded ? "pl-6" : "group-hover/sidebar:pl-6",
      )}
    >
      {children}
    </CollapsibleContent>
  </Collapsible>
);

export default SidebarSection;
