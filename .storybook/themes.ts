// アプリの data-theme と同じ値。_document.tsx の themeScript の valid と揃える
export const THEMES = [
  "dark-blue",
  "dark-green",
  "dark-red",
  "dark-orange",
  "dark-yellow",
  "dark-purple",
  "dark-pink",
  "dark-cyan",
  "dark-abyss",
  "dark-midnight",
  "dark-forest",
  "dark-ember",
  "dark-onsen",
  "dark-v34",
  "light-blue",
  "light-green",
  "light-rose",
  "light-purple",
  "light-v20",
] as const;

export const applyTheme = (theme: string) => {
  const html = document.documentElement;
  const isLight = theme.startsWith("light");
  html.setAttribute("data-theme", theme);
  html.classList.toggle("light", isLight);
  html.classList.toggle("dark", !isLight);
  html.style.colorScheme = isLight ? "light" : "dark";
};
