import {
  HEADER_GRADIENTS,
  HEADER_IMAGE_URL_PREFIX,
} from "@/constants/profile/headerGradients";
import type {
  HeaderBackground,
  HeaderInk,
} from "@/types/users/headerBackground";

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

const toLinear = (c: number) => {
  const s = c / 255;
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/**
 * 単色の背景に対し、白と黒のうちコントラスト比の高い方を文字色に選ぶ（WCAG の相対輝度）
 */
export const inkForColor = (hex: string): HeaderInk => {
  const n = parseInt(hex.slice(1), 16);
  const l =
    0.2126 * toLinear((n >> 16) & 255) +
    0.7152 * toLinear((n >> 8) & 255) +
    0.0722 * toLinear(n & 255);
  return 1.05 / (l + 0.05) >= (l + 0.05) / 0.05 ? "light" : "dark";
};

/**
 * DB の 2 列を背景に戻す。型と値が合わないもの（消えたプリセット等）は背景なしとして扱う
 */
export const toHeaderBackground = (
  type: string | null | undefined,
  value: string | null | undefined,
): HeaderBackground | null => {
  if (!type || !value) return null;
  if (type === "color" && HEX_COLOR.test(value)) return { type, value };
  if (type === "gradient" && HEADER_GRADIENTS.some((g) => g.key === value)) {
    return { type, value };
  }
  if (type === "image" && value.startsWith(HEADER_IMAGE_URL_PREFIX)) {
    return { type, value };
  }
  return null;
};

/** 背景を描くための CSS と、上に置く文字の色 */
export const resolveHeaderBackground = (
  bg: HeaderBackground,
): { background?: string; image?: string; ink: HeaderInk } => {
  if (bg.type === "image") return { image: bg.value, ink: "light" };
  if (bg.type === "gradient") {
    const preset = HEADER_GRADIENTS.find((g) => g.key === bg.value);
    return preset
      ? { background: preset.css, ink: preset.ink }
      : { ink: "light" };
  }
  return { background: bg.value, ink: inkForColor(bg.value) };
};
