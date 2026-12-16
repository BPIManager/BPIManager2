"use client";

import Text from "@/components/ui/complex/layout/box/text";

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <Text as="h3" textStyle="bodyStrong" tone="default">
    {children}
  </Text>
);

export default SectionTitle;
