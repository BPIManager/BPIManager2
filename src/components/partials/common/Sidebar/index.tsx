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
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

// Separator — only shown in expanded mode
const Sep = ({ expanded }: { expanded: boolean }) =>
  expanded ? <Box mx={3} my={0.5} h="px" bg="bpim-border/50" /> : null;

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
    <Flex h="full" direction="col" gap={1} overflowY="auto" py={2} px={2}>
      {/* Support */}
      <Box
        asChild
        mb={1}
        w="full"
        justify="start"
        px={3}
        fontWeight="bold"
        color="pink-400"
        border
        borderColor="pink-400/20"
        bg="pink-600/10"
        _hover={{ bg: "pink-400/10", color: "pink-300" }}
      >
        <Button asChild variant="ghost" size="sm" onClick={onClose}>
          <Link href="/support">
            <Flex w="full" align="center" gap={3}>
              <Box as={HeartHandshake} h={5} w={5} shrink={0} />
              <span className={labelCn} style={labelStyle}>
                {t("nav.support")}
              </span>
            </Flex>
          </Link>
        </Button>
      </Box>

      {/* Nav items */}
      <Flex as="nav" flex={1} direction="col" gap={1}>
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
              <Badge variant="secondary">BETA</Badge>
            </Box>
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
      </Flex>

      {/* Pin/unpin toggle — desktop only (only rendered when onTogglePin is provided) */}
      {onTogglePin && (
        <Box mt="auto" borderT borderColor="bpim-border" pt={1}>
          <Box
            asChild
            w="full"
            justify="start"
            px={3}
            color="bpim-muted"
            _hover={{ color: "bpim-text" }}
          >
            <Button variant="ghost" size="sm" onClick={onTogglePin}>
              <Flex w="full" align="center" gap={3}>
                {pinned ? (
                  <Box as={PanelLeftClose} h={5} w={5} shrink={0} />
                ) : (
                  <Box as={PanelLeftOpen} h={5} w={5} shrink={0} />
                )}
                <span className={labelCn} style={labelStyle}>
                  {pinned ? t("nav.sidebar.unpin") : t("nav.sidebar.pin")}
                </span>
              </Flex>
            </Button>
          </Box>
        </Box>
      )}
    </Flex>
  );
};

export default SidebarContent;
