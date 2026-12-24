import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import ShareCardPreview from "@/components/ui/complex/media/share-card-preview/share-card-preview";

const svg = (width: number, height: number) =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#3b82f6"/></svg>`,
  )}`;

const meta = {
  title: "Media/ShareCardPreview",
  component: ShareCardPreview,
  args: {
    src: svg(1200, 675),
    alt: "シェアする画像のプレビュー",
    shape: "wide",
  },
} satisfies Meta<typeof ShareCardPreview>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Wide: Story = {};
export const Tall: Story = { args: { src: svg(1080, 1350), shape: "tall" } };
export const Long: Story = { args: { src: svg(1080, 2441), shape: "long" } };
export const Rendering: Story = { args: { src: null, busy: true } };
