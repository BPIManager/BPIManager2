import dayjs from "@/lib/dayjs";
import type { NotificationItem as NotificationItemType } from "@/types/users/notifications";
import NotificationRow from "@/components/ui/complex/row/notification-row";
import { useTranslation } from "@/hooks/common/useTranslation";

export function notificationRowProps(n: NotificationItemType, t: ReturnType<typeof useTranslation>["t"]) {
  const overtaken = n.type === "overtaken";
  const myScore = n.myScore ?? 0;
  const rivalScore = n.rivalScore ?? 0;
  return {
    href: `/users/${n.senderId}`,
    sender: { name: n.senderName, image: n.senderImage },
    time: { iso: n.timestamp, label: dayjs(n.timestamp).fromNow() },
    message: overtaken ? {
      before: n.senderName + t("notifications.overtaken.pre"),
      song: { title: n.songTitle ?? "", difficulty: n.songDifficulty },
      after: t("notifications.overtaken.post"),
    } : n.senderName + t(n.type === "followApproved" ? "notifications.followApproved.msg" : "notifications.follow.msg"),
    scores: overtaken ? [
      { label: t("notifications.myScore"), value: myScore },
      { label: t("notifications.rivalScore"), value: rivalScore },
    ] : undefined,
    exDelta: overtaken ? myScore - rivalScore : undefined,
  };
}

const NotificationItem = ({ n }: { n: NotificationItemType }) => {
  const { t } = useTranslation();
  return <NotificationRow {...notificationRowProps(n, t)} />;
};

export default NotificationItem;
