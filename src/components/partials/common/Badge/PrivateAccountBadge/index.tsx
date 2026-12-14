import SharedPrivateAccountBadge from "@/components/ui/complex/value/private-account-badge";
import { useTranslation } from "@/hooks/common/useTranslation";

export default function PrivateAccountBadge({ size, className }: { size?: "sm" | "xs"; className?: string }) {
  const { t } = useTranslation();
  return <SharedPrivateAccountBadge label={t("common.privateAccount")} size={size} className={className} />;
}
