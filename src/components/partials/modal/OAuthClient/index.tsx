"use client";

import { useState } from "react";
import { useOAuthClient } from "@/hooks/users/useOAuthClient";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { KeyRound, Copy, RefreshCw, Trash2 } from "lucide-react";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslation } from "@/hooks/common/useTranslation";
import { SITE_URL } from "@/constants/site/url";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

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
    <ResponsiveSheet
      size="xl"
      open={open}
      onOpenChange={onOpenChange}
      icon={<Box as={KeyRound} h={5} w={5} color="bpim-muted" />}
      title={t("settings.oauthClient.title")}
      description={t("settings.oauthClient.desc")}
    >
      <Box flex={1} overflowY="auto" p={6}>
        <OAuthClientContent />
      </Box>
    </ResponsiveSheet>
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
    <Flex direction="col" gap={6}>
      <Flex direction="col" gap={2}>
        <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
          {t("settings.oauthClient.mcpEndpointLabel")}
        </Text>
        <Flex w={{ base: "full", md: 112.5 }} align="center">
          <Box
            asChild
            h={9}
            flex={1}
            roundedR="none"
            borderColor="bpim-border"
            bg="bpim-bg/40"
            fontFamily="mono"
            fontSize="xs"
            _focusVisible={{ ring: 0 }}
          >
            <Input value={MCP_ENDPOINT_URL} readOnly />
          </Box>
          <Box
            asChild
            h={9}
            roundedL="none"
            borderY
            borderR
            borderColor="bpim-border"
            px={3}
            _hover={{ bg: "bpim-overlay" }}
          >
            <Button
              variant="secondary"
              onClick={() =>
                copyToClipboard(
                  MCP_ENDPOINT_URL,
                  t("settings.oauthClient.copied"),
                )
              }
            >
              <Box as={Copy} h={4} w={4} />
            </Button>
          </Box>
        </Flex>
      </Flex>

      <Flex direction="col" gap={2}>
        <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
          {t("settings.oauthClient.redirectUriLabel")}
        </Text>
        <Box
          asChild
          minH={16}
          w={{ base: "full", md: 112.5 }}
          borderColor="bpim-border"
          bg="bpim-bg/40"
          fontFamily="mono"
          fontSize="xs"
        >
          <Textarea
            value={redirectUrisInput}
            onChange={(e) => setRedirectUrisInput(e.target.value)}
            placeholder={t("settings.oauthClient.redirectUriPlaceholder")}
          />
        </Box>
      </Flex>

      {(clientInfo?.exists || issuedSecret) && (
        <Flex
          direction="col"
          gap={3}
          rounded="lg"
          border
          borderColor="bpim-border"
          p={4}
        >
          <Flex direction="col" gap={1}>
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              {t("settings.oauthClient.clientIdLabel")}
            </Text>
            <Flex w={{ base: "full", md: 112.5 }} align="center">
              <Box
                asChild
                h={9}
                flex={1}
                roundedR="none"
                borderColor="bpim-border"
                bg="bpim-bg/40"
                fontFamily="mono"
                fontSize="xs"
                _focusVisible={{ ring: 0 }}
              >
                <Input value={clientInfo?.clientId ?? ""} readOnly />
              </Box>
              <Box
                asChild
                h={9}
                roundedL="none"
                borderY
                borderR
                borderColor="bpim-border"
                px={3}
                _hover={{ bg: "bpim-overlay" }}
              >
                <Button
                  variant="secondary"
                  onClick={() =>
                    clientInfo?.clientId &&
                    copyToClipboard(
                      clientInfo.clientId,
                      t("settings.oauthClient.copied"),
                    )
                  }
                >
                  <Box as={Copy} h={4} w={4} />
                </Button>
              </Box>
            </Flex>
          </Flex>

          <Flex direction="col" gap={1}>
            <Text fontSize="xs" fontWeight="bold" color="bpim-muted">
              {t("settings.oauthClient.clientSecretLabel")}
            </Text>
            <Flex w={{ base: "full", md: 112.5 }} align="center">
              <Box
                asChild
                h={9}
                flex={1}
                roundedR="none"
                borderColor="bpim-border"
                bg="bpim-bg/40"
                fontFamily="mono"
                fontSize="xs"
                _focusVisible={{ ring: 0 }}
              >
                <Input
                  value={issuedSecret || clientInfo?.maskedSecret || ""}
                  readOnly
                />
              </Box>
              {issuedSecret && (
                <Box
                  asChild
                  h={9}
                  roundedL="none"
                  borderY
                  borderR
                  borderColor="bpim-border"
                  px={3}
                  _hover={{ bg: "bpim-overlay" }}
                >
                  <Button
                    variant="secondary"
                    onClick={() =>
                      copyToClipboard(
                        issuedSecret,
                        t("settings.oauthClient.copied"),
                      )
                    }
                  >
                    <Box as={Copy} h={4} w={4} />
                  </Button>
                </Box>
              )}
            </Flex>
            {issuedSecret && (
              <Text
                as="p"
                fontSize="2xs"
                fontWeight="bold"
                color="bpim-warning"
              >
                {t("settings.oauthClient.warning")}
              </Text>
            )}
          </Flex>
        </Flex>
      )}

      <Flex wrap="wrap" gap={2}>
        <Box asChild h={9} px={6} fontWeight="bold">
          <Button disabled={isLoading} onClick={handleIssueClick}>
            {isLoading ? (
              <LoadingSpinner size="sm" />
            ) : clientInfo?.exists ? (
              <Box as={RefreshCw} mr={1} h={3} w={3} />
            ) : null}
            {clientInfo?.exists
              ? t("settings.oauthClient.reissue")
              : t("settings.oauthClient.issue")}
          </Button>
        </Box>

        {clientInfo?.exists && (
          <Box asChild h={9} px={6} fontWeight="bold" color="bpim-danger">
            <Button
              variant="outline"
              disabled={isLoading}
              onClick={() => setIsDeleteConfirmOpen(true)}
            >
              <Box as={Trash2} mr={1} h={3} w={3} />
              {t("settings.oauthClient.delete")}
            </Button>
          </Box>
        )}
      </Flex>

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
    </Flex>
  );
}
