import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import Pagination from "./pagination";

const meta = {
  title: "Complex/navigation/Pagination",
  component: Pagination,
} satisfies Meta<typeof Pagination>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default = {
  args: { labels: { navigation: "ページ送り", previous: "前のページ", next: "次のページ", first: "最初のページ", pageSize: "1ページの表示件数" }, page: 3, availability: { totalPages: 24 }, onPageChange: () => {} },
  render: function Preview(args) {
    const [page, setPage] = useState(args.page);
    return <Pagination {...args} page={page} onPageChange={setPage} />;
  },
} satisfies Story;
