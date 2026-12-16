import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import GalleryDraftList from "@/components/ui/complex/media/gallery-draft-list/gallery-draft-list";

const preview = (hue: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><rect width="200" height="200" fill="hsl(${hue} 60% 30%)"/></svg>`,
  )}`;

const meta = {
  title: "Media/GalleryDraftList",
  component: GalleryDraftList,
  args: {
    previews: [20, 120, 200, 300, 40].map((hue) => ({
      key: String(hue),
      src: preview(hue),
    })),
  },
} satisfies Meta<typeof GalleryDraftList>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
