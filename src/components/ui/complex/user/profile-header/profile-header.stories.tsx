import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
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
        <a className="text-bpim-primary" href="#">
          IIDX: 6196-0282
        </a>
        <a className="text-bpim-primary" href="#">
          @sigeyukiy1998
        </a>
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
