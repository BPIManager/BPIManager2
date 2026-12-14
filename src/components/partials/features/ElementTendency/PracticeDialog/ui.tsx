import type { ReactNode } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Stack } from "@/components/ui/complex/layout/layout";

export const PracticeEmpty = ({ children }: { children: ReactNode }) => (
  <li className="py-12 text-center text-sm text-bpim-muted">{children}</li>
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
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        placement="bottom-sheet"
        disableScrollWrapper
        className="flex h-[85svh] flex-col gap-0 overflow-hidden p-0 md:max-w-2xl md:flex"
      >
        <DialogHeader className="gap-3 border-b border-bpim-border p-4 pr-12">
          <DialogTitle className="font-bold">{title}</DialogTitle>
          <DialogDescription className="text-xs text-bpim-muted">
            {description}
          </DialogDescription>
          {filter}
        </DialogHeader>
        <Stack asChild gap="md">
          <ul className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-4">
            {children}
          </ul>
        </Stack>
      </DialogContent>
    </Dialog>
  );
}

export default PracticeDialogView;
