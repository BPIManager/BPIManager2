import "@/styles/globals.css";

import type { Preview } from "@storybook/nextjs-vite";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LocaleContext } from "@/contexts/locale/LocaleContext";
import { DEFAULT_THEME, THEMES, applyTheme } from "@/hooks/common/useTheme";

const preview: Preview = {
  globalTypes: {
    theme: {
      description: "テーマ",
      toolbar: {
        title: "Theme",
        icon: "paintbrush",
        items: THEMES.map((t) => ({ value: t.id, title: t.id })),
        dynamicTitle: true,
      },
    },
    locale: {
      description: "表示言語",
      toolbar: {
        title: "Locale",
        icon: "globe",
        items: [
          { value: "ja", title: "日本語" },
          { value: "en", title: "English" },
          { value: "zh-TW", title: "繁體中文" },
          { value: "ko", title: "한국어" },
        ],
        dynamicTitle: true,
      },
    },
  },
  initialGlobals: { theme: DEFAULT_THEME, locale: "ja" },
  parameters: {
    layout: "padded",
    controls: { expanded: true },
  },
  decorators: [
    (Story, context) => {
      const { theme, locale } = context.globals;
      applyTheme(theme);
      document.documentElement.lang = locale;
      return (
        <LocaleContext.Provider value={{ locale, setLocale: () => {} }}>
          <TooltipProvider>
            <Story />
          </TooltipProvider>
        </LocaleContext.Provider>
      );
    },
  ],
};

export default preview;
