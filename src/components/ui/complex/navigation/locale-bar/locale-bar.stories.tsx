import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import LocaleBar from "@/components/ui/complex/navigation/locale-bar/locale-bar";

const meta = {
  title: "Navigation/LocaleBar",
  component: LocaleBar,
  parameters: { layout: "fullscreen" },
  args: {
    open: true,
    showHint: true,
    options: [
      { value: "ja", label: "日本語" },
      { value: "en", label: "English" },
      { value: "zh-TW", label: "繁體中文" },
      { value: "ko", label: "한국어" },
    ],
    onSelect: () => {},
    onClose: () => {},
  },
  render: (args) => (
    <div className="h-60">
      <LocaleBar {...args} />
    </div>
  ),
} satisfies Meta<typeof LocaleBar>;

export default meta;
type Story = StoryObj<typeof meta>;

/** ページの先頭にいる間は吹き出しも出す */
export const Default: Story = {};

/** 読み進めた後は帯だけにする */
export const WithoutHint: Story = { args: { showHint: false } };
