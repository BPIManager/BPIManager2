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
import NotificationItem, { notificationRowProps } from "./item";
import NotificationList from "@/components/ui/complex/list/notification-list";
import NotificationRequestItem from "./requestItem";
import { Button } from "@/components/ui/button";
import { AppTabsGroup, TabsContent } from "@/components/ui/complex/tabs";
import { useTranslation } from "@/hooks/common/useTranslation";
import { useUser } from "@/contexts/users/UserContext";
import ViewPermissionsModal from "@/components/partials/modal/ViewPermissions";
import Text from "@/components/ui/complex/typography/text";
import { Stack, Inline } from "@/components/ui/complex/layout/layout";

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
          <Button
            variant="ghost"
            size="icon"
            position="relative"
            cursor="pointer"
            foreground="muted"
            hoverForeground="text"
            height="9"
            width="9"
            aria-label={
              unreadCount > 0
                ? `${t("notifications.trigger.label")} (${unreadCount > 99 ? "99+" : unreadCount})`
                : t("notifications.trigger.label")
            }
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <Inline
                asChild
                align="center"
                justify="center"
                radius="full"
                paddingX="xs"
              >
                <Text
                  className="absolute -top-0.5 -right-0.5 h-4.5 min-w-4.5 bg-bpim-danger ring-2 ring-bpim-bg"
                  variant="strong-small"
                  family="mono"
                >
                  {unreadCount > 99 ? "99+" : unreadCount}
                </Text>
              </Inline>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-87.5 overflow-hidden border-bpim-border bg-bpim-surface-2 p-0 shadow-2xl"
        >
          <Tabs
            value={activeTab}
            onValueChange={(v) => setActiveTab(v as NotificationTab)}
            className="w-full"
          >
            <AppTabsGroup
              aria-label={t("notifications.trigger.label")}
              visual="minimal"
              listClassName="rounded-none border-b border-bpim-border bg-bpim-bg/50"
              tabs={[
                { value: "all", label: t("notifications.tab.all") },
                { value: "follow", label: t("notifications.tab.follow") },
                { value: "overtaken", label: t("notifications.tab.overtaken") },
                {
                  value: "requests",
                  label:
                    requests.length > 0
                      ? `${t("notifications.tab.requests")} (${requests.length})`
                      : t("notifications.tab.requests"),
                },
              ]}
            />
            <TabsContent
              value={activeTab}
              className={`max-h-100 p-2 ${activeTab === "requests" ? "overflow-y-auto overscroll-contain" : ""}`}
            >
              {activeTab === "requests" ? (
                <>
                  {requests.length === 0 ? (
                    <Stack gap="lg" align="center" padding="3xl">
                      <Text as="p" variant="muted" align="center">
                        {isLoadingRequests
                          ? ""
                          : t("notifications.requests.empty")}
                      </Text>
                      {canManagePermissions && !isLoadingRequests && (
                        <Button
                          variant="outline"
                          size="sm"
                          height="8"
                          onClick={() => setIsPermissionsOpen(true)}
                        >
                          {t("viewPermissions.inviteLink")}
                        </Button>
                      )}
                    </Stack>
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
                  renderItems={(items) => (
                    <NotificationList label={t("notifications.trigger.label")} items={items.map((item, i) => ({ id: `${item.timestamp}-${i}`, ...notificationRowProps(item, t) }))} />
                  )}
                />
              )}
            </TabsContent>
            {canManagePermissions &&
              (activeTab === "requests" || activeTab === "follow") && (
                <div className="border-t border-bpim-border bg-bpim-bg/50 p-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    foreground="muted"
                    hoverForeground="text"
                    height="8"
                    justify="start"
                    onClick={() => setIsPermissionsOpen(true)}
                    fullWidth
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {t("viewPermissions.open")}
                  </Button>
                </div>
              )}
          </Tabs>
        </PopoverContent>
      </Popover>
      <ViewPermissionsModal
        isOpen={isPermissionsOpen}
        onClose={() => setIsPermissionsOpen(false)}
      />
    </>
  );
};

export default NotificationBell;
