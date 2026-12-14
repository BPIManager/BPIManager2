import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { globalEntries } from "@/stories/review/ranking-fixtures";
import GlobalRankingList from "./global-ranking-list";

const meta = { title: "Complex/list/GlobalRankingList", component: GlobalRankingList } satisfies Meta<typeof GlobalRankingList>;
export default meta;

export const Default: StoryObj<typeof meta> = { args: { entries: globalEntries, onSelect: () => {} } };
