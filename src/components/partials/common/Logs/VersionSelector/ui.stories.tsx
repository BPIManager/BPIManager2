import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import LogFilterSection from "./ui";

const meta = {
  title: "Complex/filter/LogFilters",
  component: LogFilterSection,
  parameters: {
    nextjs: {
      router: {
        pathname: "/users/[userId]/logs/[version]",
        query: { userId: "player", version: "34", groupedBy: "lastPlayed", granularity: "day" },
      },
    },
  },
} satisfies Meta<typeof LogFilterSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { version: "34", groupedBy: "lastPlayed", granularity: "day" },
} satisfies Story;
