"use client";

import React from "react";
import NextLink from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

interface MenuItemProps extends React.AnchorHTMLAttributes<HTMLAnchorElement> {
  icon: LucideIcon;
  title: string;
  subtitle?: string | React.ReactNode;
  iconColor?: string;
  href?: string;
  isExternal?: boolean;
}

const ReusableMenuItem = ({
  icon: IconComponent,
  title,
  subtitle,
  iconColor = "text-bpim-text",
  href,
  isExternal,
  className,
  ...props
}: MenuItemProps) => {
  const Container = href ? (isExternal ? "a" : NextLink) : "button";

  return (
    // @ts-expect-error Containerは"a" | typeof NextLink | "button"の合成型のためpropsの型検査が緩くなる
    <Container
      href={href || "#"}
      target={isExternal ? "_blank" : undefined}
      rel={isExternal ? "noopener noreferrer" : undefined}
      className={cn(
        "group block w-full rounded-xl border border-bpim-border bg-bpim-bg/40 p-4 transition-all duration-200 mt-4",
        "hover:border-bpim-border hover:bg-bpim-surface-2/60 hover:no-underline",
        className,
      )}
      {...props}
    >
      <Inline gap="xl" align="center" fullWidth>
        <div className={cn("shrink-0", iconColor)}>
          <IconComponent size={24} />
        </div>

        <Stack gap="none" align="start" grow textAlign="left">
          <Text
            variant="inherit"
            size="base"
            weight="bold"
            color="text"
            tracking="tight"
          >
            {title}
          </Text>
          {subtitle && <Text variant="supporting">{subtitle}</Text>}
        </Stack>

        <div className="text-bpim-subtle transition-transform duration-300 ease-out group-hover:translate-x-1 group-hover:text-bpim-text">
          <ChevronRight size={20} />
        </div>
      </Inline>
    </Container>
  );
};

export default ReusableMenuItem;
