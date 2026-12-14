import dayjs from "@/lib/dayjs";
import { translations } from "@/lib/i18n/translations";
import type { NotificationItem } from "@/types/users/notifications";
import type { NotificationListProps } from "@/components/ui/complex/list/notification-list";

export const notifications: NotificationItem[] = [
  {
    type: "overtaken",
    timestamp: "2026-12-14T12:00:00+09:00",
    senderId: "sample",
    senderName: "DJ RIVAL",
    senderImage: null,
    songTitle: "AA",
    songDifficulty: "ANOTHER",
    myScore: 3125,
    rivalScore: 3157,
  },
  {
    type: "followApproved",
    timestamp: "2026-12-14T11:00:00+09:00",
    senderId: "rival",
    senderName: "DJ SAMPLE",
    senderImage: null,
  },
];

export const proposedNotifications: NotificationListProps["items"] = notifications.map((item) => ({
  id: item.senderId + item.timestamp,
  href: "/users/" + item.senderId,
  sender: { name: item.senderName, image: item.senderImage },
  time: { iso: item.timestamp, label: dayjs(item.timestamp).fromNow() },
  message: item.type === "overtaken" && item.songTitle ? {
    song: { title: item.songTitle, difficulty: item.songDifficulty },
    after: " であなたを上回りました",
  } : translations["notifications.followApproved.msg"].ja,
  scores: item.myScore !== undefined && item.rivalScore !== undefined ? [
    { label: "自分", value: item.myScore },
    { label: "ライバル", value: item.rivalScore },
  ] : undefined,
  exDelta: item.myScore !== undefined && item.rivalScore !== undefined ? item.myScore - item.rivalScore : undefined,
}));
