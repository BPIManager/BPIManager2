"use client";

import { useMemo, useState } from "react";
import { ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import ResponsiveSheet from "@/components/ui/complex/overlay/responsive-sheet/responsive-sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { AppTabsGroup } from "@/components/ui/complex/navigation/tabs/tabs";
import ActionConfirmDialog from "@/components/ui/complex/overlay/action-confirm-dialog/action-confirm-dialog";
import {
  useFollowRequests,
  type PendingFollowRequest,
} from "@/hooks/users/useFollowRequests";
import {
  useViewPermissions,
  type ApprovedFollower,
} from "@/hooks/users/useViewPermissions";
import { useTranslation } from "@/hooks/common/useTranslation";
import FollowInviteSection from "@/components/partials/modal/AccountSettings/followInvite";
import { PermissionRow } from "./ui";
import EmptyState from "@/components/ui/complex/feedback/empty-state/empty-state";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

type Tab = "pending" | "approved";

interface Props {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * 非公開アカウントの閲覧権限の管理。承認待ち（リクエスト・未承認のフォロワー）の承認/却下と、
 * 承認済みフォロワーの閲覧権限の取り消しを行う。取り消してもフォロー関係は残り、承認待ちに戻る。
 */
export default function ViewPermissionsModal({ isOpen, onClose }: Props) {
  const { t } = useTranslation();
  const [tab, setTab] = useState<Tab>("pending");
  const [search, setSearch] = useState("");
  const [revokeTarget, setRevokeTarget] = useState<ApprovedFollower | null>(
    null,
  );
  const [isRevoking, setIsRevoking] = useState(false);

  const {
    requests,
    approve,
    reject,
    refresh: refreshRequests,
  } = useFollowRequests();
  const { approved, revoke, refresh: refreshApproved } = useViewPermissions();

  const matches = (name: string) =>
    name.toLowerCase().includes(search.trim().toLowerCase());
  const pending = useMemo(
    () => requests.filter((r) => matches(r.requesterName)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [requests, search],
  );
  const approvedList = useMemo(
    () => approved.filter((f) => matches(f.followerName)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [approved, search],
  );

  const run = async (action: () => Promise<void>) => {
    try {
      await action();
    } catch {
      toast.error(t("notifications.requests.actionFailed"));
    }
  };

  const handleApprove = (request: PendingFollowRequest) =>
    run(async () => {
      await approve(request);
      await refreshApproved();
    });
  const handleReject = (request: PendingFollowRequest) =>
    run(async () => {
      await reject(request);
      await refreshApproved();
    });

  const handleRevoke = async () => {
    if (!revokeTarget) return;
    setIsRevoking(true);
    await run(async () => {
      await revoke(revokeTarget.followerId);
      await refreshRequests();
      setRevokeTarget(null);
    });
    setIsRevoking(false);
  };

  return (
    <>
      <ResponsiveSheet
        size="lg"
        open={isOpen}
        onOpenChange={(open) => !open && onClose()}
        icon={<Box as={ShieldCheck} h={5} w={5} color="bpim-muted" />}
        title={t("viewPermissions.title")}
        description={t("viewPermissions.desc")}
      >
        <Flex asChild minH={0} flex={1} direction="col" gap={3} p={4}>
          <Tabs value={tab} onValueChange={(v) => setTab(v as Tab)}>
            <AppTabsGroup
              visual="flat"
              tabs={[
                {
                  value: "pending",
                  label: `${t("viewPermissions.tab.pending")} (${requests.length})`,
                },
                {
                  value: "approved",
                  label: `${t("viewPermissions.tab.approved")} (${approved.length})`,
                },
              ]}
            />
            <Box
              asChild
              h={9}
              borderColor="bpim-border"
              bg="bpim-bg"
              color="bpim-text"
            >
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t("viewPermissions.search")}
              />
            </Box>

            <Box
              minH={0}
              flex={1}
              overflowY="auto"
              rounded="xl"
              border
              borderColor="bpim-border"
            >
              {tab === "pending" ? (
                pending.length === 0 ? (
                  search.trim() === "" ? (
                    // 承認待ちが無いときは、リクエストの受け口である招待URLをその場で確認・発行できるようにする
                    <Flex direction="col" gap={3} p={4}>
                      <Text as="p" fontSize="sm" color="bpim-muted">
                        {t("viewPermissions.empty.pendingInvite")}
                      </Text>
                      <FollowInviteSection />
                    </Flex>
                  ) : (
                    <EmptyState
                      size="compact"
                      title={t("viewPermissions.empty.pending")}
                    />
                  )
                ) : (
                  pending.map((r) => (
                    <PermissionRow
                      key={`${r.kind}-${r.kind === "request" ? r.id : r.requesterId}`}
                      name={r.requesterName}
                      image={r.requesterImage}
                      date={r.createdAt}
                      actions={
                        <>
                          <Box asChild h={7} px={3} fontSize="xs">
                            <Button size="sm" onClick={() => handleApprove(r)}>
                              {t("notifications.requests.approve")}
                            </Button>
                          </Box>
                          <Box asChild h={7} px={3} fontSize="xs">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleReject(r)}
                            >
                              {t("notifications.requests.reject")}
                            </Button>
                          </Box>
                        </>
                      }
                    />
                  ))
                )
              ) : approvedList.length === 0 ? (
                <EmptyState
                  size="compact"
                  title={t("viewPermissions.empty.approved")}
                />
              ) : (
                approvedList.map((f) => (
                  <PermissionRow
                    key={f.followerId}
                    name={f.followerName}
                    image={f.followerImage}
                    date={f.approvedAt}
                    actions={
                      <Box asChild h={7} px={3} fontSize="xs">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setRevokeTarget(f)}
                        >
                          {t("viewPermissions.revoke")}
                        </Button>
                      </Box>
                    }
                  />
                ))
              )}
            </Box>
          </Tabs>
        </Flex>
      </ResponsiveSheet>

      <ActionConfirmDialog
        isOpen={revokeTarget !== null}
        onClose={() => setRevokeTarget(null)}
        onConfirm={handleRevoke}
        title={t("viewPermissions.revokeConfirm.title")}
        description={`${revokeTarget?.followerName ?? ""}${t("viewPermissions.revokeConfirm.desc")}`}
        confirmLabel={t("viewPermissions.revoke")}
        isDestructive
        isLoading={isRevoking}
      />
    </>
  );
}
