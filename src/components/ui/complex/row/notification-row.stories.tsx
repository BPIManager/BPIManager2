import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import NotificationRow from "./notification-row";

const meta = {
  title: "Complex/row/NotificationRow",
  component: NotificationRow,
} satisfies Meta<typeof NotificationRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: {
    href: "/users/sample",
    sender: { name: "DJ RIVAL" },
    time: { iso: "2026-12-14T12:00:00+09:00", label: "1時間前" },
    message: { song: { title: "AA", difficulty: "ANOTHER" }, after: " であなたを上回りました" },
    scores: [{ label: "自分", value: 3125 }, { label: "ライバル", value: 3157 }],
    exDelta: -32,
  },
} satisfies Story;
