import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Tabs } from "@/components/ui/tabs";
import { useNotifications } from "@/hooks/users/useNotifications";
import { useFollowRequests } from "@/hooks/users/useFollowRequests";
import { Bell, ShieldCheck } from "lucide-react";
import { useState } from "react";
import InfiniteScrollContainer from "@/components/partials/common/ListControls/InfiniteScroll/ui";
import NotificationItem from "./item";
import NotificationRequestItem from "./requestItem";
import { Button } from "@/components/ui/button";
import { AppTabsGroup } from "@/components/ui/complex/navigation/tabs/tabs";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useUser } from "@/contexts/users/UserContext";
import ViewPermissionsModal from "@/components/partials/modal/ViewPermissions";
import Box from "@/components/ui/complex/layout/box/box";
import Flex from "@/components/ui/complex/layout/box/flex";
import Text from "@/components/ui/complex/layout/box/text";

type NotificationTab = "all" | "follow" | "overtaken" | "requests";

const NotificationBell = () => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<NotificationTab>("all");
  const [isPermissionsOpen, setIsPermissionsOpen] = useState(false);
  const { user } = useUser();
  // 閲覧権限の管理は非公開アカウントのときだけ意味を持つ
  const canManagePermissions = user?.isPublic === 0;

  const notificationRes = useNotifications(
    activeTab === "requests" ? "all" : activeTab,
  );
  const {
    unreadCount,
    markAsRead,
    notifications,
    setSize,
    isLoadingMore,
    isReachingEnd,
    isError,
  } = notificationRes;

  const {
    requests,
    isLoading: isLoadingRequests,
    approve,
    reject,
  } = useFollowRequests();

  return (
    <>
      <Popover onOpenChange={(open) => open && markAsRead()}>
        <PopoverTrigger asChild>
          <Box
            asChild
            position="relative"
            h={9}
            w={9}
            cursor="pointer"
            color="bpim-muted"
            _hover={{ color: "bpim-text" }}
          >
            <Button
              variant="ghost"
              size="icon"
              aria-label={
                unreadCount > 0
                  ? `${t("notifications.trigger.label")} (${unreadCount > 99 ? "99+" : unreadCount})`
                  : t("notifications.trigger.label")
              }
            >
              <Bell size={20} />
              {unreadCount > 0 && (
                <Flex
                  as="span"
                  position="absolute"
                  top={-0.5}
                  right={-0.5}
                  h={4.5}
                  minW={4.5}
                  align="center"
                  justify="center"
                  rounded="full"
                  bg="bpim-danger"
                  px={1}
                  fontFamily="mono"
                  fontSize="2xs"
                  fontWeight="bold"
                  color="bpim-text"
                  ring={2}
                  ringColor="bpim-bg"
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Flex>
              )}
            </Button>
          </Box>
        </PopoverTrigger>
        <Box
          asChild
          w={87.5}
          overflow="hidden"
          borderColor="bpim-border"
          bg="bpim-surface-2"
          p={0}
          shadow="2xl"
        >
          <PopoverContent align="end">
            <Box asChild w="full">
              <Tabs
                value={activeTab}
                onValueChange={(v) => setActiveTab(v as NotificationTab)}
              >
                <AppTabsGroup
                  visual="minimal"
                  listClassName="rounded-none border-b border-bpim-border bg-bpim-bg/50"
                  tabs={[
                    { value: "all", label: t("notifications.tab.all") },
                    { value: "follow", label: t("notifications.tab.follow") },
                    {
                      value: "overtaken",
                      label: t("notifications.tab.overtaken"),
                    },
                    {
                      value: "requests",
                      label:
                        requests.length > 0
                          ? `${t("notifications.tab.requests")} (${requests.length})`
                          : t("notifications.tab.requests"),
                    },
                  ]}
                />
                <Box
                  maxH={100}
                  p={2}
                  overflowY={activeTab === "requests" ? "auto" : undefined}
                  overscroll={activeTab === "requests" ? "contain" : undefined}
                >
                  {activeTab === "requests" ? (
                    <>
                      {requests.length === 0 ? (
                        <Flex direction="col" align="center" gap={3} p={6}>
                          <Text
                            as="p"
                            textAlign="center"
                            fontSize="sm"
                            color="bpim-muted"
                          >
                            {isLoadingRequests
                              ? ""
                              : t("notifications.requests.empty")}
                          </Text>
                          {canManagePermissions && !isLoadingRequests && (
                            <Box asChild h={8} px={3} fontSize="xs">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => setIsPermissionsOpen(true)}
                              >
                                {t("viewPermissions.inviteLink")}
                              </Button>
                            </Box>
                          )}
                        </Flex>
                      ) : (
                        requests.map((r) => (
                          <NotificationRequestItem
                            key={`${r.kind}-${r.kind === "request" ? r.id : r.requesterId}`}
                            request={r}
                            onApprove={approve}
                            onReject={reject}
                          />
                        ))
                      )}
                    </>
                  ) : (
                    <InfiniteScrollContainer
                      items={notifications}
                      setSize={setSize}
                      isLoadingMore={isLoadingMore}
                      isReachingEnd={isReachingEnd}
                      isError={isError}
                      maxH="400px"
                      emptyMessage={t("notifications.empty")}
                      renderItem={(n, i) => (
                        <NotificationItem key={`${n.timestamp}-${i}`} n={n} />
                      )}
                    />
                  )}
                </Box>
                {canManagePermissions &&
                  (activeTab === "requests" || activeTab === "follow") && (
                    <Box
                      borderT
                      borderColor="bpim-border"
                      bg="bpim-bg/50"
                      p={1}
                    >
                      <Box
                        asChild
                        h={8}
                        w="full"
                        justify="start"
                        gap={1.5}
                        px={3}
                        fontSize="xs"
                        color="bpim-muted"
                        _hover={{ color: "bpim-text" }}
                      >
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setIsPermissionsOpen(true)}
                        >
                          <Box as={ShieldCheck} h={3.5} w={3.5} />
                          {t("viewPermissions.open")}
                        </Button>
                      </Box>
                    </Box>
                  )}
              </Tabs>
            </Box>
          </PopoverContent>
        </Box>
      </Popover>
      <ViewPermissionsModal
        isOpen={isPermissionsOpen}
        onClose={() => setIsPermissionsOpen(false)}
      />
    </>
  );
};

export default NotificationBell;
