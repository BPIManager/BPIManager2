"use client";

import NextLink from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";
import { Inline } from "@/components/ui/complex/layout/layout";

interface Props {
  href: string;
  title: string;
  desc: string;
  buttonLabel: string;
}

const MonthlyReviewBannerUI = ({ href, title, desc, buttonLabel }: Props) => (
  <Inline
    backgroundGradient="surface"
    gap="lg"
    align="center"
    justify="between"
    radius="card"
    border="default"
    paddingX="xl"
    paddingY="lg"
  >
    <Inline gap="md" align="center" minWidth="0">
      <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
      <div className="min-w-0">
        <Text as="p" variant="strong" leading="tight">
          {title}
        </Text>
        <Text as="p" variant="field-hint" truncate>
          {desc}
        </Text>
      </div>
    </Inline>
    <Button asChild size="sm" variant="secondary" noShrink>
      <NextLink href={href}>{buttonLabel}</NextLink>
    </Button>
  </Inline>
);

export default MonthlyReviewBannerUI;
