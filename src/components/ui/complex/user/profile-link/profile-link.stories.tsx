import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ExternalLink, NotebookPen, Youtube } from "lucide-react";
import ProfileLink from "@/components/ui/complex/user/profile-link/profile-link";

const meta = {
  title: "User/ProfileLink",
  component: ProfileLink,
  args: {
    href: "#",
    label: "@bpim_channel",
    icon: <Youtube aria-hidden />,
    trailing: <ExternalLink aria-hidden />,
    compact: true,
  },
  render: (args) => (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
      <ProfileLink
        as="button"
        label="IIDX: 6196-0282"
        trailing={<ExternalLink aria-hidden />}
      />
      <ProfileLink {...args} />
      <ProfileLink
        href="#"
        label="bpim_note"
        icon={<NotebookPen aria-hidden />}
        trailing={<ExternalLink aria-hidden />}
        compact
      />
    </div>
  ),
} satisfies Meta<typeof ProfileLink>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Phone: Story = {
  globals: { viewport: { value: "mobile1", isRotated: false } },
};
