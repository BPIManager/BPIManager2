import type { HeaderInk } from "@/types/users/headerBackground";

export interface HeaderGradientPreset {
  key: string;
  css: string;
  ink: HeaderInk;
}

/** ユーザーが選ぶ背景の色なので bpim-* トークンではなく色を直接持つ */
export const HEADER_GRADIENTS = [
  {
    key: "sunset",
    css: "linear-gradient(120deg, #f97316, #db2777)",
    ink: "light",
  },
  {
    key: "ocean",
    css: "linear-gradient(120deg, #0284c7, #4338ca)",
    ink: "light",
  },
  {
    key: "forest",
    css: "linear-gradient(120deg, #059669, #115e59)",
    ink: "light",
  },
  {
    key: "dusk",
    css: "linear-gradient(120deg, #6d28d9, #be185d)",
    ink: "light",
  },
  {
    key: "night",
    css: "linear-gradient(120deg, #0f172a, #334155)",
    ink: "light",
  },
  {
    key: "mint",
    css: "linear-gradient(120deg, #a7f3d0, #bae6fd)",
    ink: "dark",
  },
  {
    key: "peach",
    css: "linear-gradient(120deg, #fed7aa, #fbcfe8)",
    ink: "dark",
  },
  {
    key: "sand",
    css: "linear-gradient(120deg, #fef3c7, #e7e5e4)",
    ink: "dark",
  },
] as const satisfies readonly HeaderGradientPreset[];

/** 帯の画像はアップロードしたものだけ。保存先（Firebase Storage）の URL に限る */
export const HEADER_IMAGE_URL_PREFIX =
  "https://firebasestorage.googleapis.com/";

export type HeaderGradientKey = (typeof HEADER_GRADIENTS)[number]["key"];

export const HEADER_GRADIENT_KEYS = HEADER_GRADIENTS.map(
  (g) => g.key,
) as unknown as readonly [HeaderGradientKey, ...HeaderGradientKey[]];
