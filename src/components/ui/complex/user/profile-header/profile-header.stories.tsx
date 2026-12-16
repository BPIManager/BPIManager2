import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ExternalLink, NotebookPen, Youtube } from "lucide-react";
import ProfileLink from "@/components/ui/complex/user/profile-link/profile-link";
import XMark from "@/components/ui/complex/user/profile-link/x-mark";
import ProfileHeader from "@/components/ui/complex/user/profile-header/profile-header";

const meta = {
  title: "User/ProfileHeader",
  component: ProfileHeader,
  parameters: { layout: "fullscreen" },
  args: {
    avatar: (
      <Avatar frame="raised" className="h-full w-full">
        <AvatarFallback className="text-2xl font-black">森亜</AvatarFallback>
      </Avatar>
    ),
    name: "森亜るるか",
    links: (
      <>
        <ProfileLink
          href="#"
          label="IIDX: 6196-0282"
          trailing={<ExternalLink aria-hidden />}
        />
        <ProfileLink
          href="#"
          label="@bpim2"
          icon={<XMark />}
          trailing={<ExternalLink aria-hidden />}
          compact
        />
        <ProfileLink
          href="#"
          label="@bpim_channel"
          icon={<Youtube aria-hidden />}
          trailing={<ExternalLink aria-hidden />}
          compact
        />
        <ProfileLink
          href="#"
          label="bpim_note"
          icon={<NotebookPen aria-hidden />}
          trailing={<ExternalLink aria-hidden />}
          compact
        />
      </>
    ),
    bio: "このサイト作ってます",
    follows: (
      <div className="flex gap-4 text-xs text-bpim-muted">
        <span>
          <b className="font-mono text-sm text-bpim-text">18</b> フォロー
        </span>
        <span>
          <b className="font-mono text-sm text-bpim-text">14</b> フォロワー
        </span>
      </div>
    ),
    actions: (
      <Button variant="outline" size="sm">
        編集
      </Button>
    ),
  },
} satisfies Meta<typeof ProfileHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const WithoutBio: Story = { args: { bio: undefined } };
export const Phone: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
};

// 明るい色が混ざった写真の代わり。暗くする幕の効き具合を見る
const BUSY_IMAGE = `data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="400"><rect width="1600" height="400" fill="#fef9c3"/><circle cx="200" cy="200" r="180" fill="#fde047"/><circle cx="700" cy="120" r="140" fill="#ffffff"/><circle cx="1200" cy="260" r="200" fill="#67e8f9"/></svg>',
)}`;

export const LightColor: Story = {
  args: { background: { type: "color", value: "#fde047" } },
};
export const DarkColor: Story = {
  args: { background: { type: "color", value: "#1e3a8a" } },
};
export const Gradient: Story = {
  args: { background: { type: "gradient", value: "sunset" } },
};
export const LightGradient: Story = {
  args: { background: { type: "gradient", value: "peach" } },
};
export const Image: Story = {
  args: { background: { type: "image", value: BUSY_IMAGE } },
};
