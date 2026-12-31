"use client";

import { useState } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import dayjs from "@/lib/dayjs";
import { roleThemeOf, type RoleKey } from "@/constants/theme/roles";
import type { UserRoleInfo } from "@/types/users/profile";
import { Button } from "@/components/ui/button";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

/** 絵柄の線の量に合わせて、アイコンの大きさを変える */
const ICON_SIZE: Record<RoleKey, { compact: string; full: string }> = {
  coffee: { compact: "h-3 w-3", full: "h-3.5 w-3.5" },
  saba: { compact: "h-3.5 w-3.5", full: "h-4 w-4" },
  iidx: { compact: "h-4 w-4", full: "h-5 w-5" },
  developer: { compact: "h-3 w-3", full: "h-3.5 w-3.5" },
  pro: { compact: "h-3 w-3", full: "h-3.5 w-3.5" },
};

export type RoleBadgeProps = UserRoleInfo & {
  /** full はロールの名前も出す */
  variant?: "compact" | "full";
  size?: "normal" | "small";
  /** 支援のページを開くボタンを出さない */
  hideSupportLink?: boolean;
};

/** ロールの札。押すと、支援の段階と期間を出す */
const RoleBadge = ({
  role,
  description,
  grantedAt,
  variant = "compact",
  size = "normal",
  hideSupportLink = false,
}: RoleBadgeProps) => {
  const [open, setOpen] = useState(false);
  const { t } = useTranslation();
  const theme = roleThemeOf(role);
  if (!theme) return null;

  const { icon: Icon, label } = theme;
  const days = dayjs().diff(dayjs(grantedAt), "day");
  const date = dayjs(grantedAt).format("YYYY-MM-DD");
  const tooltipText = description || label;
  const isFull = variant === "full";

  return (
    <TooltipProvider>
      <Tooltip
        open={open}
        onOpenChange={(v) => {
          if (!v) setOpen(false);
        }}
      >
        <TooltipTrigger asChild>
          <Surface
            as="button"
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setOpen((v) => !v);
            }}
            variant="outline"
            shape="pill"
            interactive
            display="inline-flex"
            align="center"
            gap={1.5}
            textStyle={size === "small" ? "label" : "heading"}
            padX={isFull ? "md" : "sm"}
            padY="xs"
            className={theme.badge}
          >
            <Icon className={ICON_SIZE[role as RoleKey][variant]} />
            {isFull && <span>{label}</span>}
          </Surface>
        </TooltipTrigger>
        <Flex
          asChild
          direction="col"
          align="center"
          gap={0.5}
          textAlign="center"
        >
          <TooltipContent>
            <Text textStyle="strong">
              {t("role.supporterLevel")}
              {tooltipText}
            </Text>
            <Text textStyle="caption" tone="muted">
              {days} {t("role.supportingDays")}
              <br />
              {date}より
            </Text>
            {!hideSupportLink && (
              <Box asChild mt={1}>
                <Button
                  size="xs"
                  onClick={() => window.open(`${SITE_URL}/support`)}
                >
                  {t("role.whatIsSupporter")}
                </Button>
              </Box>
            )}
          </TooltipContent>
        </Flex>
      </Tooltip>
    </TooltipProvider>
  );
};

export default RoleBadge;
