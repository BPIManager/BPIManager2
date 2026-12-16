import type { ReactNode } from "react";
import ResponsiveSheet from "@/components/ui/complex/responsive-sheet";

export const PracticeEmpty = ({ children }: { children: ReactNode }) => <li className="py-12 text-center text-sm text-bpim-muted">{children}</li>;

function PracticeDialogView({ title, description, filter, onClose, children }: { title: string; description: string; filter: ReactNode; onClose: () => void; children: ReactNode }) {
  return (
    <ResponsiveSheet
      open
      onOpenChange={(open) => !open && onClose()}
      title={title}
      description={description}
      headerExtra={filter}
      size="xl"
      height="tall"
      bodyClassName="p-0"
    >
      <ul className="flex flex-col gap-2 p-4">{children}</ul>
    </ResponsiveSheet>
  );
}

export default PracticeDialogView;
