import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import DisclosureChevron from "@/components/ui/complex/navigation/disclosure-chevron/disclosure-chevron";

const meta = {
  title: "Navigation/DisclosureChevron",
  component: DisclosureChevron,
  args: { open: false },
} satisfies Meta<typeof DisclosureChevron>;

export default meta;
type Story = StoryObj<typeof meta>;

function ToggleDemo() {
  const [open, setOpen] = useState(false);
  return (
    <Button variant="ghost" onClick={() => setOpen(!open)}>
      詳しく
      <DisclosureChevron open={open} />
    </Button>
  );
}

export const Toggle: Story = { render: () => <ToggleDemo /> };
