import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { ListMusic, Music, ScrollText, Target, UsersIcon } from "lucide-react";
import ShortcutPicker, {
  ShortcutSlots,
} from "@/components/ui/complex/form/shortcut-picker/shortcut-picker";

const ITEMS = [
  { id: "songList", label: "楽曲一覧", icon: <ListMusic aria-hidden /> },
  { id: "scoreLog", label: "更新ログ", icon: <ScrollText aria-hidden /> },
  { id: "rivals", label: "ライバル", icon: <UsersIcon aria-hidden /> },
  { id: "goals", label: "目標管理", icon: <Target aria-hidden /> },
  { id: "songs", label: "楽曲情報", icon: <Music aria-hidden /> },
];

const meta = {
  title: "Form/ShortcutPicker",
  component: ShortcutPicker,
  args: {
    groups: [{ label: "スコア", items: ITEMS }],
    slots: ["songList", "scoreLog", "rivals"],
    selected: 0,
    onChoose: () => {},
    selectedLabel: "この枠で選択中",
    swapLabel: "入れ替え",
  },
  render: function Render(args) {
    const [selected, setSelected] = useState(args.selected);
    return (
      <div className="flex max-w-md flex-col gap-4">
        <ShortcutSlots
          label="変える枠"
          slots={ITEMS.slice(0, 3)}
          selected={selected}
          onSelect={setSelected}
        />
        <ShortcutPicker {...args} selected={selected} />
      </div>
    );
  },
} satisfies Meta<typeof ShortcutPicker>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
