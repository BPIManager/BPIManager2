import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Default as RowExample } from "../row/notification-row.stories";
import NotificationList from "./notification-list";

const meta = {
  title: "Complex/list/NotificationList",
  component: NotificationList,
} satisfies Meta<typeof NotificationList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "通知", empty: { title: "通知はありません" }, items: [{ id: "1", ...RowExample.args }, { id: "2", href: "/users/new-rival", sender: { name: "DJ RIVAL" }, time: { iso: "2026-12-14T11:00:00+09:00", label: "2時間前" }, message: "フォローしました" }] },
} satisfies Story;
