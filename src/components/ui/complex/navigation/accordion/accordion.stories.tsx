import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const meta = {
  title: "Navigation/Accordion",
  component: Accordion,
  args: { type: "multiple" },
} satisfies Meta<typeof Accordion>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Plain: Story = {
  render: () => (
    <Accordion type="single" collapsible>
      <AccordionItem value="a">
        <AccordionTrigger>見出し</AccordionTrigger>
        <AccordionContent>中身の文章</AccordionContent>
      </AccordionItem>
    </Accordion>
  ),
};

export const FramedList: Story = {
  render: () => (
    <Accordion type="multiple" framed>
      {["物量", "縦連", "そのほか"].map((label) => (
        <AccordionItem key={label} value={label}>
          <AccordionTrigger padded>
            {label}
            <span className="text-xs font-normal text-bpim-muted">12曲</span>
          </AccordionTrigger>
          <AccordionContent padded plain>
            {label}の譜面の一覧
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  ),
};
