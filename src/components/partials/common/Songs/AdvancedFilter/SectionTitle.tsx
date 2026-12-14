"use client";

import Text from "@/components/ui/complex/typography/text";

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <Text
    variant="strong-small"
    as="h3"
  >
    {children}
  </Text>
);

export default SectionTitle;
