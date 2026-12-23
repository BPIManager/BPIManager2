import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ProfileLinksEditor from "@/components/ui/complex/user/profile-links-editor/profile-links-editor";

const labels = {
  x: "X",
  youtube: "YouTube",
  note: "note",
  add: "リンクを追加",
  remove: "削除",
};

const meta = {
  title: "User/ProfileLinksEditor",
  component: ProfileLinksEditor,
  args: {
    links: [
      { kind: "x", value: "bpimanager" },
      { kind: "youtube", value: "bpim2" },
      { kind: "note", value: "?invalid" },
    ],
    onChange: () => {},
    labels,
  },
  render: function Render(args) {
    const [links, setLinks] = useState(args.links);
    return (
      <div className="max-w-md">
        <ProfileLinksEditor {...args} links={links} onChange={setLinks} />
      </div>
    );
  },
} satisfies Meta<typeof ProfileLinksEditor>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { links: [] } };
