import { JSX } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ExternalLink, type LucideIcon } from "lucide-react";
import SidebarItem, {
  SidebarLabel,
  SidebarReveal,
} from "@/components/ui/complex/navigation/sidebar-item/sidebar-item";
import { Badge } from "@/components/ui/badge";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

export interface SidebarMenuItem {
  label: string;
  icon: LucideIcon | ((props: { className?: string }) => JSX.Element);
  href: string;
  exact?: boolean;
  isExternal?: boolean;
  isComingSoon?: boolean;
  isBeta?: boolean;
  /** ページを移らずに実行する操作（指定すると href へはリンクしない） */
  onSelect?: () => void;
}

interface MenuItemButtonProps {
  item: SidebarMenuItem;
  isNested?: boolean;
  /** サイドバーが展開表示中かどうか */
  expanded: boolean;
  onClose?: () => void;
}

/** サイドバーの通常/ネストされたメニュー項目ボタン */
export const MenuItemButton = ({
  item,
  isNested = false,
  expanded,
  onClose,
}: MenuItemButtonProps) => {
  const router = useRouter();
  const { t } = useTranslation();

  const isActive =
    !item.isExternal &&
    !item.onSelect &&
    (item.href === "/" || item.exact
      ? router.asPath === item.href
      : router.asPath === item.href ||
        router.asPath.startsWith(item.href + "/") ||
        router.asPath.startsWith(item.href + "?"));

  const content = (
    <Flex w="full" align="center" gap={3}>
      <Box asChild h={5} w={5} shrink={0}>
        <item.icon />
      </Box>
      <SidebarLabel expanded={expanded}>{item.label}</SidebarLabel>
      {item.isBeta && (
        <SidebarReveal expanded={expanded}>
          <Badge variant="info" size="sm">
            BETA
          </Badge>
        </SidebarReveal>
      )}
      {item.isComingSoon && (
        <SidebarReveal expanded={expanded}>
          <Box asChild tone="muted">
            <Badge variant="outline" size="sm">
              {t("common.comingSoon")}
            </Badge>
          </Box>
        </SidebarReveal>
      )}
      {item.isExternal && (
        <SidebarReveal expanded={expanded}>
          <Box as={ExternalLink} h={3} w={3} dim="strong" />
        </SidebarReveal>
      )}
    </Flex>
  );

  return (
    <SidebarItem
      asChild
      active={isActive}
      unavailable={item.isComingSoon}
      indent={isNested ? (expanded ? "nested" : "nestedCollapsed") : "none"}
      onClick={item.isComingSoon ? undefined : onClose}
    >
      {item.isComingSoon ? (
        content
      ) : item.onSelect ? (
        <button type="button" onClick={item.onSelect}>
          {content}
        </button>
      ) : item.isExternal ? (
        <a href={item.href} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      ) : (
        <Link href={item.href}>{content}</Link>
      )}
    </SidebarItem>
  );
};
