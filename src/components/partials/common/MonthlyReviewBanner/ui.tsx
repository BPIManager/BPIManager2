"use client";

import NextLink from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface Props {
  href: string;
  title: string;
  desc: string;
  buttonLabel: string;
}

const MonthlyReviewBannerUI = ({ href, title, desc, buttonLabel }: Props) => (
  <Flex
    align="center"
    justify="between"
    gap={3}
    rounded="xl"
    border
    borderColor="bpim-border"
    bg="bpim-surface"
    px={4}
    py={3}
  >
    <Flex align="center" gap={2} minW={0}>
      <Box as={Sparkles} h={4} w={4} shrink={0} tone="warning" />
      <Box minW={0}>
        <Text as="p" textStyle="heading" tone="default">
          {title}
        </Text>
        <Text as="p" textStyle="body" tone="muted" truncate>
          {desc}
        </Text>
      </Box>
    </Flex>
    <Box asChild shrink={0} textStyle="body" h={7}>
      <Button asChild size="sm" variant="secondary">
        <NextLink href={href}>{buttonLabel}</NextLink>
      </Button>
    </Box>
  </Flex>
);

export default MonthlyReviewBannerUI;
