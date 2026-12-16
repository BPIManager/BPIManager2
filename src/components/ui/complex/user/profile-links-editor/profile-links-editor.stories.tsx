import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ProfileLinksEditor from "@/components/ui/complex/user/profile-links-editor/profile-links-editor";
import type { ProfileLink } from "@/types/users/profileSettings";

const labels = {
  x: "X",
  youtube: "YouTube",
  note: "note",
  add: "リンクを追加",
  remove: "削除",
};

const Stateful = ({ initial }: { initial: ProfileLink[] }) => {
  const [links, setLinks] = useState(initial);
  return (
    <div className="max-w-md">
      <ProfileLinksEditor links={links} onChange={setLinks} labels={labels} />
    </div>
  );
};

const meta = {
  title: "User/ProfileLinksEditor",
  component: Stateful,
  args: {
    initial: [
      { kind: "x", value: "sigeyukiy1998" },
      { kind: "youtube", value: "bpim2" },
      { kind: "note", value: "?invalid" },
    ],
  },
} satisfies Meta<typeof Stateful>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Empty: Story = { args: { initial: [] } };
