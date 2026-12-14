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
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

type MenuItemProps = {
  label: string;
  onClick: () => void;
  danger?: boolean;
};

const MenuItem = ({ label, onClick, danger = false }: MenuItemProps) => (
  <Button
    onClick={onClick}
    className={`duration-150${danger ? "" : ""}
    `}
    group={true}
    display={"flex"}
    fullWidth={true}
    cursor={"pointer"}
    align={"center"}
    justify={"between"}
    radius={"md"}
    paddingX={"lg"}
    paddingY={"sm"}
    textSize={"xs"}
    transition={"all"}
    textWeight={!danger ? "normal" : danger ? "bold" : undefined}
    foreground={!danger ? "text" : danger ? "danger" : undefined}
    hoverBackground={
      !danger ? "overlay-base" : danger ? "danger-soft" : undefined
    }
  >
    <span>{label}</span>
    <ChevronRight className="h-3 w-3 opacity-40 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:opacity-80" />
  </Button>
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
          <Button
            ringOffset="sm"
            ringOffsetColor="surface"
            cursor="pointer"
            focusRingWidth={2}
            focusRing="primary"
          >
            <Avatar className="h-8 w-8">
              <AvatarImage
                src={user?.profileImage || ""}
                alt={user?.userName || "User"}
              />
              <AvatarFallback className="bg-bpim-overlay text-bpim-text text-xs">
                {user?.userName?.slice(0, 2) || "U"}
              </AvatarFallback>
            </Avatar>
          </Button>
        </PopoverTrigger>

        <PopoverContent
          align="end"
          sideOffset={8}
          className={cn(
            "p-0 overflow-hidden",
            view === "accounts" ? "w-64" : "w-52",
          )}
        >
          <Stack
            background="overlay-strong"
            gap="xs"
            paddingX="xl"
            paddingY="lg"
          >
            <Inline gap="md" align="center" justify="between">
              <Text as="p" variant="strong" truncate>
                {user?.userName || "Guest"}
              </Text>
              {user?.role && (
                <RoleBadge {...user.role} variant="full" size="small" />
              )}
            </Inline>
            <Text
              variant="inherit"
              as="p"
              size="11px"
              weight="bold"
              color="warning"
              family="mono"
            >
              ☆12 BPI {user?.totalBpi ?? -15}
            </Text>
          </Stack>

          {user?.userId && (
            <Inline
              borderSide="bottom"
              gap="md"
              align="center"
              paddingX="xl"
              paddingY="md"
              border="default"
            >
              <Link
                href={`/users/${user.userId}/following`}
                onClick={close}
                className="group flex items-baseline gap-1 cursor-pointer"
              >
                <Text
                  groupHoverColor="primary"
                  transition="colors"
                  variant="strong-small"
                >
                  {user.followingCount ?? 0}
                </Text>
                <Text
                  groupHoverColor="text"
                  transition="colors"
                  variant="inherit"
                  size="10px"
                  color="text-muted"
                >
                  {t("nav.user.following")}
                </Text>
              </Link>
              <Text selectNone variant="inherit" size="xs" color="border">
                ·
              </Text>
              <Link
                href={`/users/${user.userId}/followers`}
                onClick={close}
                className="group flex items-baseline gap-1 cursor-pointer"
              >
                <Text
                  groupHoverColor="primary"
                  transition="colors"
                  variant="strong-small"
                >
                  {user.followerCount ?? 0}
                </Text>
                <Text
                  groupHoverColor="text"
                  transition="colors"
                  variant="inherit"
                  size="10px"
                  color="text-muted"
                >
                  {t("nav.user.followers")}
                </Text>
              </Link>
            </Inline>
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
            <Stack gap="none" padding="xs">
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

              <Separator className="bg-bpim-border my-1" />

              <MenuItem
                label={t("nav.signOut")}
                onClick={() => authActions.logout()}
                danger
              />
            </Stack>
          )}
        </PopoverContent>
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
