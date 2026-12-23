import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Pagination from "@/components/ui/complex/navigation/pagination/pagination";

const LAST_PAGE = 5;

const meta = {
  title: "Navigation/Pagination",
  component: Pagination,
  args: { p: 1, hasMore: true, onPageChange: () => {} },
  render: function Render(args) {
    const [p, setP] = useState(args.p);
    return (
      <Pagination {...args} p={p} hasMore={p < LAST_PAGE} onPageChange={setP} />
    );
  },
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstPage: Story = {};
export const MiddlePage: Story = { args: { p: 3 } };
export const LastPage: Story = { args: { p: LAST_PAGE } };
