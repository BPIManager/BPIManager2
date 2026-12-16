import "@/styles/globals.css";

import type { Preview } from "@storybook/nextjs-vite";
import { TooltipProvider } from "@/components/ui/tooltip";
import { THEMES, applyTheme } from "./themes";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "テーマ",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: [...THEMES],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: "dark-blue" },
  parameters: {
    layout: "padded",
    controls: { expanded: true },
  },
  decorators: [
    (Story, context) => {
      applyTheme(context.globals.theme ?? "dark-blue");
      return (
        <TooltipProvider>
          <Story />
        </TooltipProvider>
      );
    },
  ],
};

export default preview;
