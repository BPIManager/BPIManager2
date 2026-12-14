import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export interface ConfirmDeleteDialogProps {
  open: boolean;
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  pending?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export default function ConfirmDeleteDialog({
  open, title, description, cancelLabel, confirmLabel, pending, onCancel, onConfirm,
}: ConfirmDeleteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !pending) onCancel(); }}>
      <DialogContent className="gap-3 rounded-xl border-bpim-border bg-bpim-surface p-4 sm:max-w-md">
        <DialogHeader className="pr-8 text-left">
          <DialogTitle className="text-sm font-bold text-bpim-text">{title}</DialogTitle>
          <DialogDescription className="text-xs text-bpim-muted">{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="m-0 flex-row flex-wrap justify-end rounded-none bg-transparent p-0 pt-2">
          <Button type="button" size="sm" variant="outline" onClick={onCancel} disabled={pending}>{cancelLabel}</Button>
          <Button type="button" size="sm" variant="destructive" onClick={onConfirm} disabled={pending} aria-busy={pending}>{confirmLabel}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
