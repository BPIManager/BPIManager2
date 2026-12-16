import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import Pagination from "@/components/ui/complex/navigation/pagination/pagination";

const Controlled = ({
  start,
  lastPage,
}: {
  start: number;
  lastPage: number;
}) => {
  const [p, setP] = useState(start);
  return <Pagination p={p} hasMore={p < lastPage} onPageChange={setP} />;
};

const meta = {
  title: "Navigation/Pagination",
  component: Controlled,
  args: { start: 1, lastPage: 5 },
} satisfies Meta<typeof Controlled>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FirstPage: Story = {};
export const MiddlePage: Story = { args: { start: 3 } };
export const LastPage: Story = { args: { start: 5 } };
