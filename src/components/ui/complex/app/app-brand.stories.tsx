import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import AppBrand from "./app-brand";

const meta = {
  title: "Complex/app/AppBrand",
  component: AppBrand,
} satisfies Meta<typeof AppBrand>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "BPIM2", themeId: "dark-blue" },
} satisfies Story;

export const Version34 = { args: { ...Default.args, themeId: "dark-v34" } } satisfies Story;

export const Version20 = { args: { ...Default.args, themeId: "light-v20" } } satisfies Story;
