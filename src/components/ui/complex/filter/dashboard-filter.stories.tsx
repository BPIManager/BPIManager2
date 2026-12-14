import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { dashboardFilterCases } from "@/stories/review/dashboard-filter-cases";

const meta = { title: "Complex/filter/DashboardFilter" } satisfies Meta;
export default meta;

export const Default: StoryObj<typeof meta> = {
  render: () => <>{dashboardFilterCases[0].proposal}</>,
};
