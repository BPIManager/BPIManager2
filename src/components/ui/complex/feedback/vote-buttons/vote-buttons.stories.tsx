import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import VoteButtons from "@/components/ui/complex/feedback/vote-buttons/vote-buttons";

const meta = {
  title: "Feedback/VoteButtons",
  component: VoteButtons,
  args: { upvoteCount: 12, downvoteCount: 1, onVote: () => {} },
} satisfies Meta<typeof VoteButtons>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const Upvoted: Story = { args: { myVote: "upvote" } };
export const Disabled: Story = { args: { disabled: true } };
