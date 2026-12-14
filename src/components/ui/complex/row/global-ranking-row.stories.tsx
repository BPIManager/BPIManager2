import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { globalEntries } from "@/stories/review/ranking-fixtures";
import GlobalRankingRow from "./global-ranking-row";

const meta = { title: "Complex/row/GlobalRankingRow", component: GlobalRankingRow } satisfies Meta<typeof GlobalRankingRow>;
export default meta;

export const Default: StoryObj<typeof meta> = { args: { entry: globalEntries[29] } };
