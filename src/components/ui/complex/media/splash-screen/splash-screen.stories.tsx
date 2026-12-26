import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import SplashScreen from "@/components/ui/complex/media/splash-screen/splash-screen";

const meta: Meta<typeof SplashScreen> = {
  title: "complex/media/SplashScreen",
  component: SplashScreen,
  parameters: { layout: "fullscreen" },
  args: { leaving: false, onGone: () => {}, label: "読み込み中" },
};
export default meta;

export const Loading: StoryObj<typeof SplashScreen> = {};
