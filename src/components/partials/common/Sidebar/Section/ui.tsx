import { ReactNode } from "react";
import { ChevronRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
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
  <Box asChild w="full">
    <Collapsible open={isOpen} onOpenChange={onOpenChange}>
      <CollapsibleTrigger asChild>
        <Box
          asChild
          w="full"
          justify="start"
          gap={3}
          px={3}
          color="bpim-muted"
          display={!expanded ? "hidden" : undefined}
          _hover={{ bg: "bpim-overlay/50", color: "bpim-text" }}
          _open={{ bg: "transparent" }}
          _sidebarHover={{ display: !expanded ? "flex" : undefined }}
        >
          <Button variant="ghost" size="sm">
            {isOpen ? (
              <Box as={ChevronDown} h={5} w={5} shrink={0} />
            ) : (
              <Box as={ChevronRight} h={5} w={5} shrink={0} />
            )}
            <Text fontSize="xs" fontWeight="bold">
              {label}
            </Text>
            {badge}
          </Button>
        </Box>
      </CollapsibleTrigger>
      <Flex asChild direction="col" gap={1} mt={1}>
        <CollapsibleContent>{children}</CollapsibleContent>
      </Flex>
    </Collapsible>
  </Box>
);

export default SidebarSection;
