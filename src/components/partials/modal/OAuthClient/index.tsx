"use client";

import { useState } from "react";
import { useOAuthClient } from "@/hooks/users/useOAuthClient";
import ActionConfirmDialog from "@/components/partials/modal/Confirmation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { KeyRound, Copy, RefreshCw, Trash2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import Text from "@/components/ui/complex/typography/text";
import { Inline, Stack } from "@/components/ui/complex/layout/layout";

const MCP_ENDPOINT_URL = `${SITE_URL}/api/mcp`;

function parseRedirectUris(raw: string) {
  return raw
    .split(/[\n,]/)
    .map((uri) => uri.trim())
    .filter(Boolean);
}

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

/**
 * MCP接続（OAuth）の管理モーダル。Client ID / Secret の発行・再発行・削除を扱う。
 */
export default function OAuthClientModal({ open, onOpenChange }: Props) {
  const { t } = useTranslation();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[90vh] sm:max-w-2xl flex-col overflow-hidden rounded-2xl border-bpim-border bg-bpim-bg p-0 shadow-2xl">
        <DialogHeader className="shrink-0 border-b border-bpim-border px-6 py-4">
          <Inline gap="lg" align="center">
            <KeyRound className="h-5 w-5 text-bpim-muted" />
            <DialogTitle className="text-lg font-bold tracking-tight text-bpim-text">
              {t("settings.oauthClient.title")}
            </DialogTitle>
          </Inline>
          <DialogDescription className="text-sm text-bpim-muted">
            {t("settings.oauthClient.desc")}
          </DialogDescription>
        </DialogHeader>
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
          <OAuthClientContent />
        </div>
      </DialogContent>
    </Dialog>
  );
}

function OAuthClientContent() {
  const { clientInfo, issue, remove, isLoading } = useOAuthClient();
  const [redirectUrisInput, setRedirectUrisInput] = useState("");
  const [issuedSecret, setIssuedSecret] = useState<string | null>(null);
  const [isReissueConfirmOpen, setIsReissueConfirmOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const { t } = useTranslation();

  const copyToClipboard = (text: string, message: string) => {
    navigator.clipboard.writeText(text);
    toast.success(message);
  };

  const executeIssue = async () => {
    const redirectUris = parseRedirectUris(redirectUrisInput);
    if (redirectUris.length === 0) {
      toast.error(t("settings.oauthClient.redirectUriRequired"));
      return;
    }

    try {
      const result = await issue(redirectUris);
      setIssuedSecret(result.clientSecret);
      toast.success(t("settings.oauthClient.issued"), { duration: 10000 });
      setIsReissueConfirmOpen(false);
    } catch {
      toast.error(t("settings.oauthClient.failed"));
    }
  };

  const handleIssueClick = () => {
    if (clientInfo?.exists) {
      setIsReissueConfirmOpen(true);
    } else {
      executeIssue();
    }
  };

  const executeDelete = async () => {
    try {
      await remove();
      setIssuedSecret(null);
      setRedirectUrisInput("");
      toast.success(t("settings.oauthClient.deleted"));
      setIsDeleteConfirmOpen(false);
    } catch {
      toast.error(t("settings.oauthClient.failed"));
    }
  };

  return (
    <Stack gap="3xl">
      <Stack gap="md">
        <Text variant="muted-strong-small">
          {t("settings.oauthClient.mcpEndpointLabel")}
        </Text>
        <Inline mdWidth="112.5" gap="none" align="center" fullWidth>
          <Input
            value={MCP_ENDPOINT_URL}
            readOnly
            className="h-9 flex-1 rounded-r-none border-bpim-border bg-bpim-bg/40 font-mono text-xs focus-visible:ring-0"
          />
          <Button
            variant="secondary"
            borderSide="y-end"
            borderColor="default"
            hoverBackground="overlay-base"
            paddingX="lg"
            onClick={() =>
              copyToClipboard(
                MCP_ENDPOINT_URL,
                t("settings.oauthClient.copied"),
              )
            }
            size="lg"
            shape="joinedLeft"
          >
            <Copy className="h-4 w-4" />
          </Button>
        </Inline>
      </Stack>

      <Stack gap="md">
        <Text variant="muted-strong-small">
          {t("settings.oauthClient.redirectUriLabel")}
        </Text>
        <Textarea
          value={redirectUrisInput}
          onChange={(e) => setRedirectUrisInput(e.target.value)}
          placeholder={t("settings.oauthClient.redirectUriPlaceholder")}
          className="min-h-16 w-full md:w-112.5 border-bpim-border bg-bpim-bg/40 font-mono text-xs"
        />
      </Stack>

      {(clientInfo?.exists || issuedSecret) && (
        <Stack gap="lg" radius="lg" border="default" padding="xl">
          <Stack gap="xs">
            <Text variant="muted-strong-small">
              {t("settings.oauthClient.clientIdLabel")}
            </Text>
            <Inline mdWidth="112.5" gap="none" align="center" fullWidth>
              <Input
                value={clientInfo?.clientId ?? ""}
                readOnly
                className="h-9 flex-1 rounded-r-none border-bpim-border bg-bpim-bg/40 font-mono text-xs focus-visible:ring-0"
              />
              <Button
                variant="secondary"
                borderSide="y-end"
                borderColor="default"
                hoverBackground="overlay-base"
                paddingX="lg"
                onClick={() =>
                  clientInfo?.clientId &&
                  copyToClipboard(
                    clientInfo.clientId,
                    t("settings.oauthClient.copied"),
                  )
                }
                size="lg"
                shape="joinedLeft"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </Inline>
          </Stack>

          <Stack gap="xs">
            <Text variant="muted-strong-small">
              {t("settings.oauthClient.clientSecretLabel")}
            </Text>
            <Inline mdWidth="112.5" gap="none" align="center" fullWidth>
              <Input
                value={issuedSecret || clientInfo?.maskedSecret || ""}
                readOnly
                className="h-9 flex-1 rounded-r-none border-bpim-border bg-bpim-bg/40 font-mono text-xs focus-visible:ring-0"
              />
              {issuedSecret && (
                <Button
                  variant="secondary"
                  borderSide="y-end"
                  borderColor="default"
                  hoverBackground="overlay-base"
                  paddingX="lg"
                  onClick={() =>
                    copyToClipboard(
                      issuedSecret,
                      t("settings.oauthClient.copied"),
                    )
                  }
                  size="lg"
                  shape="joinedLeft"
                >
                  <Copy className="h-4 w-4" />
                </Button>
              )}
            </Inline>
            {issuedSecret && (
              <Text
                variant="inherit"
                as="p"
                size="10px"
                weight="bold"
                color="warning"
              >
                {t("settings.oauthClient.warning")}
              </Text>
            )}
          </Stack>
        </Stack>
      )}

      <Inline gap="md" wrap align="stretch">
        <Button
          paddingX="3xl"
          disabled={isLoading}
          onClick={handleIssueClick}
          size="lg"
          weight="bold"
        >
          {isLoading ? (
            <LoadingSpinner size="sm" />
          ) : clientInfo?.exists ? (
            <RefreshCw className="mr-1 h-3 w-3" />
          ) : null}
          {clientInfo?.exists
            ? t("settings.oauthClient.reissue")
            : t("settings.oauthClient.issue")}
        </Button>

        {clientInfo?.exists && (
          <Button
            variant="outline"
            foreground="danger"
            paddingX="3xl"
            disabled={isLoading}
            onClick={() => setIsDeleteConfirmOpen(true)}
            size="lg"
            weight="bold"
          >
            <Trash2 className="mr-1 h-3 w-3" />
            {t("settings.oauthClient.delete")}
          </Button>
        )}
      </Inline>

      <ActionConfirmDialog
        isOpen={isReissueConfirmOpen}
        onClose={() => setIsReissueConfirmOpen(false)}
        onConfirm={executeIssue}
        isLoading={isLoading}
        title={t("settings.oauthClient.reissueDialogTitle")}
        description={t("settings.oauthClient.reissueDialogDesc")}
        confirmLabel={t("common.reissue")}
        isDestructive
      />

      <ActionConfirmDialog
        isOpen={isDeleteConfirmOpen}
        onClose={() => setIsDeleteConfirmOpen(false)}
        onConfirm={executeDelete}
        isLoading={isLoading}
        title={t("settings.oauthClient.deleteDialogTitle")}
        description={t("settings.oauthClient.deleteDialogDesc")}
        confirmLabel={t("settings.oauthClient.delete")}
        isDestructive
      />
    </Stack>
  );
}
