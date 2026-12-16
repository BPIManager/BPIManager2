import { JSX } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ExternalLink, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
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

const labelCn =
  "flex-1 text-left whitespace-nowrap overflow-hidden opacity-0 transition-opacity duration-150 group-hover/sidebar:opacity-100";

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

  const labelStyle = expanded ? { opacity: 1 } : undefined;
  const showFlex = !expanded ? "hidden group-hover/sidebar:flex" : "";
  const showBlock = !expanded ? "hidden group-hover/sidebar:block" : "";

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
      <span className={labelCn} style={labelStyle}>
        {item.label}
      </span>
      {item.isBeta && (
        <Box
          asChild
          fontSize="2xs"
          px={1.5}
          py={0}
          bg="blue-500/10"
          color="blue-400"
          borderColor="blue-500/20"
          fontWeight="bold"
        >
          <Badge variant="secondary" className={showFlex}>
            BETA
          </Badge>
        </Box>
      )}
      {item.isComingSoon && (
        <Box
          asChild
          fontSize="2xs"
          py={0}
          borderColor="bpim-border"
          color="bpim-muted"
        >
          <Badge variant="outline" className={showFlex}>
            {t("common.comingSoon")}
          </Badge>
        </Box>
      )}
      {item.isExternal && (
        <Box
          as={ExternalLink}
          h={3}
          w={3}
          shrink={0}
          opacity={40}
          className={showBlock}
        />
      )}
    </Flex>
  );

  return (
    <Box
      asChild
      w="full"
      justify="start"
      px={3}
      transition="all"
      pl={isNested ? (expanded ? 9 : 3) : 3}
      bg={isActive ? "bpim-overlay/60" : undefined}
      fontWeight="bold"
      color={isActive ? undefined : "bpim-text"}
      opacity={item.isComingSoon ? 50 : undefined}
      cursor={item.isComingSoon ? "not-allowed" : undefined}
      _sidebarHover={{ pl: isNested ? (expanded ? undefined : 9) : undefined }}
    >
      <Button
        asChild
        variant={isActive ? "secondary" : "ghost"}
        size="sm"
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
      </Button>
    </Box>
  );
};
