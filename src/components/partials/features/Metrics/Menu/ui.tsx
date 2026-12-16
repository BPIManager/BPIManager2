"use client";

import React from "react";
import NextLink from "next/link";
import { ChevronRight, type LucideIcon } from "lucide-react";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <Box
      asChild
      group
      display="block"
      w="full"
      rounded="xl"
      border
      borderColor="bpim-border"
      bg="bpim-bg/40"
      p={4}
      transition="all"
      duration={200}
      mt={4}
      _hover={{
        borderColor: "bpim-border",
        bg: "bpim-surface-2/60",
        noUnderline: true,
      }}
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
            <Text fontSize="base" fontWeight="bold" color="bpim-text">
              {title}
            </Text>
            {subtitle && (
              <Text fontSize="xs" color="bpim-muted">
                {subtitle}
              </Text>
            )}
          </Flex>

          <Box
            color="bpim-subtle"
            transition="transform"
            duration={300}
            ease="out"
            _groupHover={{ translateX: 1, color: "bpim-text" }}
          >
            <ChevronRight size={20} />
          </Box>
        </Flex>
      </Container>
    </Box>
  );
};

export default ReusableMenuItem;
