import { Dialog, DialogContent } from "@/components/ui/dialog";
import { LoginRequiredCard } from "@/components/partials/common/Auth/LoginRequired/ui";
import Box from "@/components/ui/complex/layout/box/box";

interface LoginDialogProps {
  isOpen: boolean;
  onClose: () => void;
  variant?: "loginRequired" | "addAccount";
}

function LoginDialog({ isOpen, onClose, variant }: LoginDialogProps) {
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Box
        asChild
        maxW="md"
        borderStyle="none"
        bg="transparent"
        pad="none"
        shadow="none"
        outline="none"
      >
        <DialogContent>
          <LoginRequiredCard isModal variant={variant} onSuccess={onClose} />
        </DialogContent>
      </Box>
    </Dialog>
  );
}

export default LoginDialog;
