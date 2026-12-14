import type { ReactNode } from "react";
import { AlertCircle, Lock, SearchX } from "lucide-react";
import ErrorState from "@/components/ui/complex/status/error-state";
import { useTranslation } from "@/hooks/common/useTranslation";

export type FetchError =
  | { status?: number; info?: { message?: string }; message?: string }
  | null
  | undefined;

interface FetchErrorStateProps {
  error?: FetchError;
  title?: string;
  description?: string;
  icon?: ReactNode;
  onRetry?: () => void;
  homeHref?: string;
  className?: string;
}

const FetchErrorState = ({ error, title, description, icon, onRetry, homeHref, className }: FetchErrorStateProps) => {
  const { t } = useTranslation();
  const status = error?.status;
  const defaults = status === 403
    ? { title: t("common.error.forbidden.title"), description: t("common.error.forbidden.description"), icon: Lock }
    : status === 404
      ? { title: t("common.error.notFound.title"), description: t("common.error.notFound.description"), icon: SearchX }
      : { title: t("common.error.fetchFailed"), description: error?.info?.message || error?.message || t("common.error.defaultMessage"), icon: AlertCircle };

  return (
    <ErrorState
      title={title ?? defaults.title}
      description={description ?? defaults.description}
      icon={defaults.icon}
      iconNode={icon}
      code={status}
      detail={error ? JSON.stringify(error, null, 2) : undefined}
      detailLabel="Error Details:"
      retry={onRetry ? { label: t("common.error.retry"), onClick: onRetry } : undefined}
      home={homeHref ? { label: t("common.error.backHome"), href: homeHref } : undefined}
      className={className}
    />
  );
};

export default FetchErrorState;
