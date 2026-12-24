"use client";

import React from "react";
import NextLink from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import Surface from "@/components/ui/complex/layout/surface/surface";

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
  iconColor = "text-bpim-primary",
  href,
  isExternal,
  className,
  ...props
}: MenuItemProps) => {
  const Container = href ? (isExternal ? "a" : NextLink) : "button";

  return (
    <Surface
      asChild
      display="block"
      w="full"
      variant="plain"
      padding="lg"
      interactive
    >
      {/* @ts-expect-error Containerは"a" | typeof NextLink | "button"の合成型のためpropsの型検査が緩くなる */}
      <Container
        href={href || "#"}
        target={isExternal ? "_blank" : undefined}
        rel={isExternal ? "noopener noreferrer" : undefined}
        className={className}
        {...props}
      >
        <Flex w="full" align="center" gap={4}>
          <Box shrink={0} className={iconColor}>
            <IconComponent size={24} />
          </Box>

          <Flex flex={1} direction="col" align="start" gap={0} textAlign="left">
            <Text textStyle="title" tone="default">
              {title}
            </Text>
            {subtitle && (
              <Text textStyle="body" tone="muted">
                {subtitle}
              </Text>
            )}
          </Flex>

          <Box tone="subtle">
            <ChevronRight size={20} />
          </Box>
        </Flex>
      </Container>
    </Surface>
  );
};

export default ReusableMenuItem;
