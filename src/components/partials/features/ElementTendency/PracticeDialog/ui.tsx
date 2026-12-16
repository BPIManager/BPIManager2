import type { ReactNode } from "react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";

export const PracticeEmpty = ({ children }: { children: ReactNode }) => (
  <Box as="li" py={12} textAlign="center" fontSize="sm" color="bpim-muted">
    {children}
  </Box>
);

function PracticeDialogView({
  title,
  description,
  filter,
  onClose,
  children,
}: {
  title: string;
  description: string;
  filter: ReactNode;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title={title}
      description={description}
      headerExtra={filter}
      size="xl"
      height="tall"
      padded={false}
    >
      <Flex as="ul" direction="col" gap={2} p={4}>
        {children}
      </Flex>
    </ResponsiveSheet>
  );
}

export default PracticeDialogView;
