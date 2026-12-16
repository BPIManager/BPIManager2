"use client";

import { useState } from "react";
import Link from "next/link";
import { useUser } from "@/contexts/users/UserContext";
import { LoginButtons } from "@/components/partials/common/Auth/Buttons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { API_V2_PREFIX } from "@/constants/logic/apiEndpoints";
import { authFetch } from "@/utils/common/fetch";
import { useTranslation } from "@/hooks/common/useTranslation";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

interface FollowInvitePreview {
  userId: string;
  userName: string;
  profileImage: string | null;
  isFollowing: boolean;
  hasPendingRequest: boolean;
}

type SubmitResult =
  | { status: "requested" | "followed" }
  | { status: "error"; message: string };

/**
 * フォロー招待(`/invite/[token]`、`type: "follow"`)の本文。
 *
 * @param token - 招待URLのトークン
 * @param preview - 招待発行者の表示情報・現在の関係性（承認済み/保留中）
 */
const FollowInviteContent = ({
  token,
  preview,
}: {
  token: string;
  preview: FollowInvitePreview;
}) => {
  const { t } = useTranslation();
  const { fbUser } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<SubmitResult | null>(
    preview.isFollowing
      ? { status: "followed" }
      : preview.hasPendingRequest
        ? { status: "requested" }
        : null,
  );

  const isSelf = fbUser?.uid === preview.userId;

  const handleSend = async () => {
    if (!fbUser) return;
    setIsSubmitting(true);
    try {
      const res = await authFetch(
        `${API_V2_PREFIX}/follow-requests`,
        "POST",
        fbUser,
        { token },
      );
      const data = await res.json();
      if (!res.ok || data?.error) {
        setResult({
          status: "error",
          message: data?.errorMessage ?? data?.message ?? t("invite.failed"),
        });
        return;
      }
      setResult({ status: data.body?.status ?? data.status });
    } catch {
      setResult({ status: "error", message: t("invite.failed") });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleWithdraw = async () => {
    if (!fbUser) return;
    setIsSubmitting(true);
    try {
      const res = await authFetch(
        `${API_V2_PREFIX}/follow-requests/${preview.userId}`,
        "DELETE",
        fbUser,
      );
      if (!res.ok) {
        setResult({ status: "error", message: t("invite.failed") });
        return;
      }
      setResult(null);
    } catch {
      setResult({ status: "error", message: t("invite.failed") });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Flex
      mx="auto"
      minH="[60vh]"
      maxW="md"
      direction="col"
      align="center"
      justify="center"
      gap={6}
      p={6}
    >
      <Box
        w="full"
        rounded="2xl"
        border
        borderColor="bpim-border"
        p={6}
        textAlign="center"
      >
        <Box
          asChild
          mx="auto"
          mb={3}
          h={16}
          w={16}
          border={2}
          borderColor="bpim-border"
        >
          <Avatar>
            <AvatarImage
              src={preview.profileImage ?? ""}
              alt={preview.userName}
            />
            <AvatarFallback>{preview.userName.slice(0, 2)}</AvatarFallback>
          </Avatar>
        </Box>
        <Text as="h1" mb={2} fontSize="lg" fontWeight="bold" color="bpim-text">
          {preview.userName}
        </Text>
        <Text as="p" mb={6} fontSize="sm" color="bpim-muted">
          {t("invite.desc")}
        </Text>

        {isSelf ? (
          <Text as="p" fontSize="sm" color="bpim-muted">
            {t("invite.self")}
          </Text>
        ) : !fbUser ? (
          <LoginButtons />
        ) : result?.status === "followed" ? (
          <Flex direction="col" gap={3}>
            <Text as="p" fontSize="sm" color="bpim-success">
              {t("invite.alreadyApproved")}
            </Text>
            <Link href={`/users/${preview.userId}`}>
              <Box asChild w="full">
                <Button variant="outline">{t("invite.viewProfile")}</Button>
              </Box>
            </Link>
          </Flex>
        ) : result?.status === "requested" ? (
          <Flex direction="col" gap={3}>
            <Text as="p" fontSize="sm" color="bpim-success">
              {t("invite.requested")}
            </Text>
            <Button
              variant="outline"
              onClick={handleWithdraw}
              disabled={isSubmitting}
            >
              {t("invite.withdraw")}
            </Button>
          </Flex>
        ) : (
          <Flex direction="col" gap={3}>
            {result?.status === "error" && (
              <Text as="p" fontSize="sm" color="bpim-danger">
                {result.message}
              </Text>
            )}
            <Button onClick={handleSend} disabled={isSubmitting}>
              {t("invite.send")}
            </Button>
          </Flex>
        )}
      </Box>
    </Flex>
  );
};

export default FollowInviteContent;
