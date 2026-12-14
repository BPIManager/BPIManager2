"use client";

import { useState } from "react";
import Link from "next/link";
import {
  FileUp,
  Settings,
  Mail,
  ScrollText,
  LayoutDashboard,
  HeartHandshake,
  PanelLeftClose,
  PanelLeftOpen,
  Target,
  ScanSearch,
  ListMusic,
} from "lucide-react";

import { useUser } from "@/contexts/users/UserContext";
import { latestVersion } from "@/constants/iidx/iidxVersions";
import { useTranslation } from "@/hooks/common/useTranslation";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import SidebarSection from "./Section/ui";
import { MenuItemButton } from "./NavButtons/ui";
import { useFeedback } from "@/contexts/feedback/FeedbackContext";
import {
  getRivalMenuItems,
  getAnalyticsMenuItems,
  getBetaMenuItems,
  getInfoMenuItems,
} from "./menuConfig";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import Text from "@/components/ui/complex/typography/text";

// Separator — only shown in expanded mode
const Sep = ({ expanded }: { expanded: boolean }) =>
  expanded ? <div className="mx-3 my-0.5 h-px bg-bpim-border/50" /> : null;

const SidebarContent = ({
  onClose,
  expanded = false,
  pinned = false,
  onTogglePin,
}: {
  onClose?: () => void;
  expanded?: boolean;
  pinned?: boolean;
  onTogglePin?: () => void;
}) => {
  const { user } = useUser();
  const { t } = useTranslation();
  const [isRivalOpen, setIsRivalOpen] = useState<boolean>(true);
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(true);
  const [isBetaOpen, setIsBetaOpen] = useState<boolean>(true);
  const [isAnalyticsOpen, setIsAnalyticsOpen] = useState<boolean>(true);

  // Text labels: opacity-0 by default, opacity-1 on hover; when expanded force-show via inline style
  const labelStyle = expanded ? { opacity: 1 } : undefined;
  const labelCn =
    "flex-1 text-left whitespace-nowrap overflow-hidden opacity-0 transition-opacity duration-150 group-hover/sidebar:opacity-100";

  const rivalMenuItems = getRivalMenuItems(t);
  const analyticsMenuItems = getAnalyticsMenuItems(t, user?.userId);
  const betaMenuItems = getBetaMenuItems(t);
  const feedback = useFeedback();
  const infoMenuItems = getInfoMenuItems(t);

  return (
    <Stack
      height="full"
      scrollbar="hidden"
      gap="xs"
      scrollable
      paddingY="md"
      paddingX="md"
    >
      {/* Support */}
      <Button
        asChild
        variant="ghost"
        size="sm"
        foreground="pink-400"
        hoverBackground="pink-soft"
        hoverForeground="pink-300"
        borderSide="all"
        borderColor="pink-soft"
        background="pink-muted"
        marginBottom="xs"
        justify="start"
        paddingX="lg"
        onClick={onClose}
        fullWidth
        weight="bold"
      >
        <Link href="/support">
          <Inline gap="lg" align="center" fullWidth>
            <HeartHandshake className="h-5 w-5 shrink-0" />
            <Text
              variant="inherit"
              as="span"
              className={labelCn}
              style={labelStyle}
            >
              {t("nav.support")}
            </Text>
          </Inline>
        </Link>
      </Button>

      {/* Nav items */}
      <nav className="flex flex-1 flex-col gap-1">
        <MenuItemButton
          item={{ label: t("nav.dashboard"), icon: LayoutDashboard, href: "/" }}
          expanded={expanded}
          onClose={onClose}
        />
        <MenuItemButton
          item={{ label: t("nav.import"), icon: FileUp, href: "/import" }}
          expanded={expanded}
          onClose={onClose}
        />

        <Sep expanded={expanded} />

        <MenuItemButton
          item={{
            label: t("nav.songList"),
            icon: ListMusic,
            href: `/my/${latestVersion}?levels=12%2C11&difficulties=LEGGENDARIA%2CHYPER%2CANOTHER`,
          }}
          expanded={expanded}
          onClose={onClose}
        />

        <MenuItemButton
          item={{
            label: t("nav.scoreLog"),
            icon: ScrollText,
            href: `/users/${user?.userId}/logs/${latestVersion}`,
          }}
          expanded={expanded}
          onClose={onClose}
        />
        <MenuItemButton
          item={{
            label: t("nav.goalManagement"),
            icon: Target,
            href: "/optimizer",
          }}
          expanded={expanded}
          onClose={onClose}
        />
        <MenuItemButton
          item={{
            label: t("nav.tendency"),
            icon: ScanSearch,
            href: user?.userId
              ? `/users/${user.userId}/tendency/${latestVersion}`
              : "/tendency",
          }}
          expanded={expanded}
          onClose={onClose}
        />

        <Sep expanded={expanded} />

        <SidebarSection
          label={t("nav.section.rivals")}
          isOpen={isRivalOpen}
          onOpenChange={setIsRivalOpen}
          expanded={expanded}
        >
          {rivalMenuItems.map((item) => (
            <MenuItemButton
              key={item.href}
              item={item}
              isNested
              expanded={expanded}
              onClose={onClose}
            />
          ))}
        </SidebarSection>

        <Sep expanded={expanded} />

        <SidebarSection
          label={t("nav.section.analytics")}
          isOpen={isAnalyticsOpen}
          onOpenChange={setIsAnalyticsOpen}
          expanded={expanded}
        >
          {analyticsMenuItems.map((item) => (
            <MenuItemButton
              key={item.href}
              item={item}
              isNested
              expanded={expanded}
              onClose={onClose}
            />
          ))}
        </SidebarSection>

        <Sep expanded={expanded} />

        <SidebarSection
          label={t("nav.section.beta")}
          isOpen={isBetaOpen}
          onOpenChange={setIsBetaOpen}
          expanded={expanded}
          badge={
            <Badge
              variant="secondary"
              className="text-[9px] px-1.5 py-0 bg-blue-500/10 text-blue-400 border-blue-500/20 font-bold tracking-tighter"
            >
              BETA
            </Badge>
          }
        >
          {betaMenuItems.map((item) => (
            <MenuItemButton
              key={item.href}
              item={item}
              isNested
              expanded={expanded}
              onClose={onClose}
            />
          ))}
        </SidebarSection>

        <Sep expanded={expanded} />

        <SidebarSection
          label={t("nav.section.info")}
          isOpen={isInfoOpen}
          onOpenChange={setIsInfoOpen}
          expanded={expanded}
        >
          {infoMenuItems.map((item) => (
            <MenuItemButton
              key={item.href}
              item={item}
              isNested
              expanded={expanded}
              onClose={onClose}
            />
          ))}
        </SidebarSection>

        <Sep expanded={expanded} />
        <MenuItemButton
          item={{
            label: t("nav.reportIssue"),
            icon: Mail,
            href: "#feedback",
            onSelect: () => feedback.open(),
          }}
          expanded={expanded}
          onClose={onClose}
        />
        <MenuItemButton
          item={{ label: t("nav.settings"), icon: Settings, href: "/settings" }}
          expanded={expanded}
          onClose={onClose}
        />
      </nav>

      {/* Pin/unpin toggle — desktop only (only rendered when onTogglePin is provided) */}
      {onTogglePin && (
        <div className="mt-auto border-t border-bpim-border pt-1">
          <Button
            variant="ghost"
            size="sm"
            foreground="muted"
            hoverForeground="text"
            justify="start"
            paddingX="lg"
            onClick={onTogglePin}
            fullWidth
          >
            <Inline gap="lg" align="center" fullWidth>
              {pinned ? (
                <PanelLeftClose className="h-5 w-5 shrink-0" />
              ) : (
                <PanelLeftOpen className="h-5 w-5 shrink-0" />
              )}
              <Text
                variant="inherit"
                as="span"
                className={labelCn}
                style={labelStyle}
              >
                {pinned ? t("nav.sidebar.unpin") : t("nav.sidebar.pin")}
              </Text>
            </Inline>
          </Button>
        </div>
      )}
    </Stack>
  );
};

export default SidebarContent;
