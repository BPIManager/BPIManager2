import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import FileDropField from "./file-drop-field";

const meta = {
  title: "Complex/form/FileDropField",
  component: FileDropField,
} satisfies Meta<typeof FileDropField>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { label: "プレー動画を選択", description: "ここに動画をドロップできます。", accept: "video/*", onFile: () => {} },
} satisfies Story;
