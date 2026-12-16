"use client";

import Text from "@/components/ui/complex/layout/box/text";

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <Text as="h3" fontSize="xs" fontWeight="bold" color="bpim-text">
    {children}
  </Text>
);

export default SectionTitle;
