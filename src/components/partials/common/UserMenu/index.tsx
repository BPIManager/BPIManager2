"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { ChevronRight } from "lucide-react";

import { useUser } from "@/contexts/users/UserContext";
import { authActions } from "@/lib/firebase/auth";
import { useTranslation } from "@/hooks/common/useTranslation";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import RoleBadge from "@/components/partials/common/Badge/UserRole";
import AccountSettings from "@/components/partials/modal/AccountSettings";
import LoginDialog from "@/components/partials/modal/LoginDialog";
import AccountSwitcher from "./AccountSwitcher";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

type MenuItemProps = {
  label: string;
  onClick: () => void;
  danger?: boolean;
};

const MenuItem = ({ label, onClick, danger = false }: MenuItemProps) => (
  <Flex
    as="button"
    onClick={onClick}
    group
    w="full"
    cursor="pointer"
    align="center"
    justify="between"
    rounded="md"
    px={3}
    py={1.5}
    fontSize="xs"
    transition="all"
    duration={150}
    fontWeight={danger ? "bold" : "normal"}
    color={danger ? "bpim-danger" : "bpim-text"}
    _hover={{ bg: danger ? "bpim-danger/10" : "bpim-overlay" }}
  >
    <span>{label}</span>
    <Box
      as={ChevronRight}
      h={3}
      w={3}
      opacity={40}
      transition="transform"
      duration={150}
      _groupHover={{ translateX: 0.5, opacity: 80 }}
    />
  </Flex>
);

const UserMenu = () => {
  const { user, fbUser, isLoading } = useUser();
  const { t } = useTranslation();
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [accountSettingsOpen, setAccountSettingsOpen] = useState(false);
  const [loginDialogOpen, setLoginDialogOpen] = useState(false);
  const [view, setView] = useState<"menu" | "accounts">("menu");

  const router = useRouter();
  const close = () => setPopoverOpen(false);
  const navigate = (path: string) => {
    close();
    router.push(path);
  };
  const setPopoverOpenAndResetView = (open: boolean) => {
    setPopoverOpen(open);
    if (!open) setView("menu");
  };

  if (!isLoading && !user) {
    return (
      <>
        <Button size="sm" onClick={() => setLoginDialogOpen(true)}>
          {t("nav.signIn")}
        </Button>
        <LoginDialog
          isOpen={loginDialogOpen}
          onClose={() => setLoginDialogOpen(false)}
        />
      </>
    );
  }

  return (
    <>
      <Popover open={popoverOpen} onOpenChange={setPopoverOpenAndResetView}>
        <PopoverTrigger asChild>
          <Box
            as="button"
            cursor="pointer"
            rounded="full"
            outline="none"
            ringOffset={2}
            ringOffsetColor="bpim-surface"
            _focusVisible={{ ring: 2, ringColor: "bpim-primary" }}
          >
            <Box asChild h={8} w={8}>
              <Avatar>
                <AvatarImage
                  src={user?.profileImage || ""}
                  alt={user?.userName || "User"}
                />
                <Box asChild bg="bpim-overlay" color="bpim-text" fontSize="xs">
                  <AvatarFallback>
                    {user?.userName?.slice(0, 2) || "U"}
                  </AvatarFallback>
                </Box>
              </Avatar>
            </Box>
          </Box>
        </PopoverTrigger>

        <Box asChild p={0} overflow="hidden" w={view === "accounts" ? 64 : 52}>
          <PopoverContent align="end" sideOffset={8}>
            <Flex bg="bpim-overlay/60" px={4} py={3} direction="col" gap={1}>
              <Flex align="center" justify="between" gap={2}>
                <Text
                  as="p"
                  truncate
                  fontSize="sm"
                  fontWeight="bold"
                  color="bpim-text"
                >
                  {user?.userName || "Guest"}
                </Text>
                {user?.role && (
                  <RoleBadge {...user.role} variant="full" size="small" />
                )}
              </Flex>
              <Text
                as="p"
                fontFamily="mono"
                fontSize="xs"
                fontWeight="bold"
                color="bpim-warning"
              >
                ☆12 BPI {user?.totalBpi ?? -15}
              </Text>
            </Flex>

            {user?.userId && (
              <Flex
                align="center"
                gap={2}
                px={4}
                py={2}
                borderB
                borderColor="bpim-border"
              >
                <Flex asChild group align="baseline" gap={1} cursor="pointer">
                  <Link
                    href={`/users/${user.userId}/following`}
                    onClick={close}
                  >
                    <Text
                      fontSize="xs"
                      fontWeight="bold"
                      color="bpim-text"
                      transition="colors"
                      _groupHover={{ color: "bpim-primary" }}
                    >
                      {user.followingCount ?? 0}
                    </Text>
                    <Text
                      fontSize="2xs"
                      transition="colors"
                      _groupHover={{ color: "bpim-text" }}
                    >
                      {t("nav.user.following")}
                    </Text>
                  </Link>
                </Flex>
                <Text color="bpim-border" fontSize="xs" select="none">
                  ·
                </Text>
                <Flex asChild group align="baseline" gap={1} cursor="pointer">
                  <Link
                    href={`/users/${user.userId}/followers`}
                    onClick={close}
                  >
                    <Text
                      fontSize="xs"
                      fontWeight="bold"
                      color="bpim-text"
                      transition="colors"
                      _groupHover={{ color: "bpim-primary" }}
                    >
                      {user.followerCount ?? 0}
                    </Text>
                    <Text
                      fontSize="2xs"
                      transition="colors"
                      _groupHover={{ color: "bpim-text" }}
                    >
                      {t("nav.user.followers")}
                    </Text>
                  </Link>
                </Flex>
              </Flex>
            )}

            {view === "accounts" ? (
              <AccountSwitcher
                currentUid={fbUser?.uid}
                onBack={() => setView("menu")}
                onRequestAddAccount={() => {
                  setPopoverOpenAndResetView(false);
                  setLoginDialogOpen(true);
                }}
                onSwitched={() => setPopoverOpenAndResetView(false)}
              />
            ) : (
              <Flex direction="col" p={1}>
                {user?.userId && (
                  <MenuItem
                    label={t("nav.user.viewProfile")}
                    onClick={() => {
                      close();
                      navigate(`/users/${user.userId}`);
                    }}
                  />
                )}
                <MenuItem
                  label={t("settings.profile.title")}
                  onClick={() => {
                    close();
                    setAccountSettingsOpen(true);
                  }}
                />
                <MenuItem
                  label={t("nav.settings")}
                  onClick={() => {
                    close();
                    navigate("/settings");
                  }}
                />
                <MenuItem
                  label={t("nav.switchAccount")}
                  onClick={() => setView("accounts")}
                />

                <Box asChild bg="bpim-border" my={1}>
                  <Separator />
                </Box>

                <MenuItem
                  label={t("nav.signOut")}
                  onClick={() => authActions.logout()}
                  danger
                />
              </Flex>
            )}
          </PopoverContent>
        </Box>
      </Popover>

      <AccountSettings
        isOpen={accountSettingsOpen}
        onClose={() => setAccountSettingsOpen(false)}
      />

      <LoginDialog
        isOpen={loginDialogOpen}
        onClose={() => setLoginDialogOpen(false)}
        variant="addAccount"
      />
    </>
  );
};

export default UserMenu;
