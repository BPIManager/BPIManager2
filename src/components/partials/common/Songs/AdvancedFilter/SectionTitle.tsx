"use client";

import Text from "@/components/ui/complex/typography/text";

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <Text
    variant="inherit"
    as="h3"
    size="10px"
    weight="bold"
    color="text"
    tracking="widest"
    transform="uppercase"
  >
    {children}
  </Text>
);

export default SectionTitle;
