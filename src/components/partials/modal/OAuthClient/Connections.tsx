"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useOAuthConnections } from "@/hooks/users/useOAuthConnections";
import dayjs from "@/lib/dayjs";
import type { OAuthConnection } from "@/types/auth/oauthConnections";

const nameOf = (c: OAuthConnection) =>
  c.clientName || c.redirectHosts[0] || c.clientId;

/** 連携中の MCP クライアントの一覧。1 件ずつ連携を解除できる */
export default function OAuthConnections() {
  const { t, tFormat } = useTranslation();
  const { connections, error, isLoading, isRevoking, revoke } =
    useOAuthConnections();
  const [target, setTarget] = useState<OAuthConnection | null>(null);

  const executeRevoke = async () => {
    if (!target) return;
    try {
      await revoke(target.clientId);
      toast.success(t("settings.oauthConnections.revoked"));
      setTarget(null);
    } catch {
      toast.error(t("settings.oauthClient.failed"));
    }
  };

  return (
    <Flex as="section" direction="col" gap={2}>
      <Text as="h3" textStyle="bodyStrong" tone="muted">
        {t("settings.oauthConnections.title")}
      </Text>
      {isLoading ? (
        <LoadingSpinner size="sm" />
      ) : error || !connections ? (
        <Text as="p" textStyle="body" tone="danger">
          {t("common.error.fetchFailed")}
        </Text>
      ) : connections.length === 0 ? (
        <Text as="p" textStyle="body" tone="muted">
          {t("settings.oauthConnections.empty")}
        </Text>
      ) : (
        <Flex as="ul" direction="col" gap={3}>
          {connections.map((c) => (
            <Flex as="li" key={c.clientId} align="center" gap={3}>
              <Flex direction="col" flex={1} minW={0}>
                <Text textStyle="bodyStrong" tone="default" truncate>
                  {nameOf(c)}
                </Text>
                <Text textStyle="body" tone="muted" truncate>
                  {c.redirectHosts.join(", ")}
                </Text>
                <Text textStyle="body" tone="muted">
                  {tFormat("settings.oauthConnections.expires", {
                    date: dayjs(c.expiresAt).tz().format("YYYY/MM/DD"),
                  })}
                </Text>
              </Flex>
              <Box asChild shrink={0} tone="danger">
                <Button
                  size="sm"
                  variant="outline"
                  disabled={isRevoking}
                  onClick={() => setTarget(c)}
                >
                  {t("settings.oauthConnections.revoke")}
                </Button>
              </Box>
            </Flex>
          ))}
        </Flex>
      )}
      <ActionConfirmDialog
        isOpen={target !== null}
        onClose={() => setTarget(null)}
        onConfirm={executeRevoke}
        isLoading={isRevoking}
        title={t("settings.oauthConnections.revokeTitle")}
        description={tFormat("settings.oauthConnections.revokeDesc", {
          name: target ? nameOf(target) : "",
        })}
        confirmLabel={t("settings.oauthConnections.revoke")}
        isDestructive
      />
    </Flex>
  );
}
