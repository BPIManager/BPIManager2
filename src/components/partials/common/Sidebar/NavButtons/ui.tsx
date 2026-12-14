import { JSX } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ExternalLink, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import { Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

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
    <Inline gap="lg" align="center" fullWidth>
      <item.icon className="h-5 w-5 shrink-0" />
      <Text variant="inherit" as="span" className={labelCn} style={labelStyle}>
        {item.label}
      </Text>
      {item.isBeta && (
        <Badge
          variant="secondary"
          className={cn(
            "text-[9px] px-1.5 py-0 bg-blue-500/10 text-blue-400 border-blue-500/20 font-bold tracking-tighter",
            showFlex,
          )}
        >
          BETA
        </Badge>
      )}
      {item.isComingSoon && (
        <Badge
          variant="outline"
          className={cn(
            "text-[10px] py-0 border-bpim-border text-bpim-muted",
            showFlex,
          )}
        >
          {t("common.comingSoon")}
        </Badge>
      )}
      {item.isExternal && (
        <ExternalLink
          className={cn("h-3 w-3 shrink-0 opacity-40", showBlock)}
        />
      )}
    </Inline>
  );

  return (
    <Button
      asChild
      variant={isActive ? "secondary" : "ghost"}
      size="sm"
      className={cn(
        "",
        isNested ? (expanded ? "pl-9" : "group-hover/sidebar:pl-9") : "",
        isActive ? "" : "",
        item.isComingSoon && "cursor-not-allowed",
      )}
      fullWidth={true}
      justify={"start"}
      paddingX={"lg"}
      transition={"all"}
      paddingLeft={!isNested ? "lg" : isNested && !expanded ? "lg" : undefined}
      background={isActive ? "overlay-strong" : undefined}
      textWeight={!isActive ? "bold" : isActive ? "bold" : undefined}
      foreground={!isActive ? "text" : undefined}
      opacity={item.isComingSoon ? 50 : undefined}
      onClick={item.isComingSoon ? undefined : onClose}
    >
      {item.isComingSoon ? (
        content
      ) : item.onSelect ? (
        <Button variant="unstyled" type="button" onClick={item.onSelect}>
          {content}
        </Button>
      ) : item.isExternal ? (
        <a href={item.href} target="_blank" rel="noopener noreferrer">
          {content}
        </a>
      ) : (
        <Link href={item.href}>{content}</Link>
      )}
    </Button>
  );
};
