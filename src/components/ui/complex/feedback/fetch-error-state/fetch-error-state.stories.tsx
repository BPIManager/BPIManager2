import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import FetchErrorState from "@/components/ui/complex/feedback/fetch-error-state/fetch-error-state";

const meta = {
  title: "Feedback/FetchErrorState",
  component: FetchErrorState,
  args: { onRetry: () => {} },
} satisfies Meta<typeof FetchErrorState>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Generic: Story = {
  args: { error: { status: 500, message: "Internal Server Error" } },
};
export const Forbidden: Story = {
  args: { error: { status: 403 }, homeHref: "/" },
};
export const NotFound: Story = {
  args: { error: { status: 404 }, homeHref: "/" },
};
