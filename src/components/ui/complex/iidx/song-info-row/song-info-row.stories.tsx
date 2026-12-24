import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ExternalLink } from "lucide-react";
import SongInfoRow, {
  SongInfoLine,
  SongInfoTag,
} from "@/components/ui/complex/iidx/song-info-row/song-info-row";

const meta = {
  title: "IIDX/SongInfoRow",
  component: SongInfoRow,
  args: {
    title: "Verflucht",
    difficulty: "ANOTHER",
    difficultyLevel: 12,
    notes: 1888,
    bpm: 222,
  },
  decorators: [
    (Story) => (
      <div className="w-96">
        <Story />
      </div>
    ),
  ],
} satisfies Meta<typeof SongInfoRow>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

/** 類似楽曲（共通の要素） */
export const Similar: Story = {
  args: {
    footer: (
      <SongInfoLine label="共通">
        <SongInfoTag>物量</SongInfoTag>
        <SongInfoTag>皿複合</SongInfoTag>
      </SongInfoLine>
    ),
  },
};

/** 練習曲（強い所・主な要素・外部リンク） */
export const Practice: Story = {
  args: {
    titleAddon: (
      <ExternalLink className="h-3.5 w-3.5 shrink-0 text-bpim-muted" />
    ),
    footer: (
      <SongInfoLine label="強い所">
        <span className="text-bpim-text">12〜18小節</span>
      </SongInfoLine>
    ),
    trailing: <SongInfoTag>主な要素</SongInfoTag>,
  },
};

/** 並び替え中の要素を大きく出す */
export const Figure: Story = {
  args: { figure: { label: "縦連", value: "42%" } },
};
