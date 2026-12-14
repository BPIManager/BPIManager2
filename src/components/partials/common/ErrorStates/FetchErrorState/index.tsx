import { ReactNode } from "react";
import Link from "next/link";
import { AlertCircle, Lock, RefreshCcw, SearchX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/hooks/common/useTranslation";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";
import { CodeBlock } from "@/components/ui/complex/typography/code-block";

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

/**
 * データ取得失敗時の表示を共通化する。error.status（403/404）に応じた既定の文言・アイコンを使い、title 等で上書きできる。
 */
const FetchErrorState = ({
  error,
  title,
  description,
  icon,
  onRetry,
  homeHref,
  className,
}: FetchErrorStateProps) => {
  const { t } = useTranslation();
  const status = error?.status;

  const variant =
    status === 403 ? "forbidden" : status === 404 ? "notFound" : "generic";

  const defaults = {
    forbidden: {
      title: t("common.error.forbidden.title"),
      description: t("common.error.forbidden.description"),
      icon: <Lock size={48} />,
      color: "text-bpim-warning",
    },
    notFound: {
      title: t("common.error.notFound.title"),
      description: t("common.error.notFound.description"),
      icon: <SearchX size={48} />,
      color: "text-bpim-muted",
    },
    generic: {
      title: t("common.error.fetchFailed"),
      description:
        error?.info?.message ||
        error?.message ||
        t("common.error.defaultMessage"),
      icon: <AlertCircle size={48} />,
      color: "text-bpim-danger",
    },
  }[variant];

  const errorDetail = error
    ? typeof error === "object"
      ? JSON.stringify(error, null, 2)
      : String(error)
    : null;

  return (
    <div
      className={cn(
        "flex min-h-100 w-full flex-col items-center justify-center gap-6 text-center",
        className,
      )}
    >
      <div
        className={cn("rounded-full bg-bpim-surface-2/60 p-6", defaults.color)}
      >
        {icon ?? defaults.icon}
      </div>

      <Stack gap="md" align="center">
        <Text
          variant="inherit"
          as="h2"
          size="xl"
          weight="bold"
          color="text"
          tracking="tight"
        >
          {title ?? defaults.title}
        </Text>
        <Text maxWidth="100" as="p" variant="muted" leading="relaxed">
          {description ?? defaults.description}
        </Text>

        {status && (
          <Text
            paddingX="md"
            paddingY="micro"
            className="rounded bg-bpim-danger/10"
            variant="inherit"
            as="code"
            size="10px"
            weight="bold"
            color="danger"
            family="mono"
            marginTop="md"
          >
            HTTP {status}
          </Text>
        )}

        {errorDetail && (
          <div className="mt-4 w-full text-left">
            <Text
              as="label"
              variant="inherit"
              marginBottom="xs"
              marginStart="xs"
              display="block"
              size="10px"
              weight="bold"
              transform="uppercase"
              tracking="wider"
              color="subtle"
            >
              Error Details:
            </Text>
            <CodeBlock variant="fetchError">{errorDetail}</CodeBlock>
          </div>
        )}
      </Stack>

      {(onRetry || homeHref) && (
        <Inline gap="lg" align="center">
          {onRetry && (
            <Button
              onClick={onRetry}
              variant="outline"
              size="sm"
              borderColor="default"
              transition="colors"
              hoverBackground="overlay-muted"
              hoverForeground="primary"
              group
              display="flex"
              align="center"
              gap="md"
              paddingX="3xl"
            >
              <RefreshCcw
                size={14}
                className="transition-transform duration-500 group-hover:rotate-180"
              />
              {t("common.error.retry")}
            </Button>
          )}
          {homeHref && (
            <Button
              asChild
              variant="outline"
              size="sm"
              borderColor="default"
              hoverBackground="overlay-muted"
              paddingX="3xl"
            >
              <Link href={homeHref}>{t("common.error.backHome")}</Link>
            </Button>
          )}
        </Inline>
      )}
    </div>
  );
};

export default FetchErrorState;
