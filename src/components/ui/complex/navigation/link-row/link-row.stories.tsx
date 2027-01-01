import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Bookmark, Camera } from "lucide-react";
import LinkRow, { LinkRowGroup } from "./link-row";

const meta: Meta<typeof LinkRow> = {
  title: "Navigation/LinkRow",
  component: LinkRow,
  args: {
    href: "/import",
    icon: Camera,
    title: "BPIM2 Camera",
    description: "リザルト画面を撮影して登録",
  },
  render: (args) => (
    <LinkRowGroup title="ほかの登録方法">
      <LinkRow {...args} />
      <LinkRow href="/import" icon={Bookmark} title="ブックマークレット" />
    </LinkRowGroup>
  ),
};
export default meta;

export const Default: StoryObj<typeof LinkRow> = {};
