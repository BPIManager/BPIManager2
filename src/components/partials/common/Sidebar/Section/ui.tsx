import SidebarItem from "@/components/ui/complex/navigation/sidebar-item/sidebar-item";
import { ReactNode } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface SidebarSectionProps {
  label: string;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  /** サイドバーが展開表示中かどうか。折りたたみ時は見出しを隠す */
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
  <Box asChild w="full">
    <Collapsible open={isOpen} onOpenChange={onOpenChange}>
      {expanded && (
        <CollapsibleTrigger asChild>
          <SidebarItem section>
            {isOpen ? (
              <Box as={ChevronDown} h={5} w={5} shrink={0} />
            ) : (
              <Box as={ChevronRight} h={5} w={5} shrink={0} />
            )}
            <Text textStyle="bodyStrong">{label}</Text>
            {badge}
          </SidebarItem>
        </CollapsibleTrigger>
      )}
      <Flex asChild direction="col" gap={1} mt={1}>
        <CollapsibleContent>{children}</CollapsibleContent>
      </Flex>
    </Collapsible>
  </Box>
);

export default SidebarSection;
