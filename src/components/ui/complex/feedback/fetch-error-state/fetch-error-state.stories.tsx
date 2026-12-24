import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Lock } from "lucide-react";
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
/** 取得は成功したが見せられないとき。文言とアイコンを差し替える（非公開のプロフィール等） */
export const CustomMessage: Story = {
  args: {
    title: "このプロフィールは非公開です",
    description: "公開範囲は本人だけが変えられます。",
    icon: <Lock size={48} />,
    onRetry: undefined,
    homeHref: "/",
  },
};
