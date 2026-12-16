export type HeaderBackgroundType = "color" | "gradient" | "image";

/** ユーザーページ最上部の帯の背景。value は単色なら #rrggbb、グラデーションならプリセットのキー、画像なら URL */
export interface HeaderBackground {
  type: HeaderBackgroundType;
  value: string;
}

/** 背景の上に置く文字の色。light は白系、dark は黒系 */
export type HeaderInk = "light" | "dark";
