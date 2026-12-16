import type { CSSProperties } from "react";

/** 列の幅の並び（grid-template-columns の値）。@2xl は入れ物の幅が広いときに替える */
export type GridTemplate = string | { base: string; "@2xl"?: string };

export interface TemplateProps {
  /** grid の列ごとの幅（"4rem minmax(0,1fr) 3rem"）。等分なら cols */
  template?: GridTemplate;
}

/** template を CSS 変数に入れ、決まったクラスで読む（任意の値でも safelist が要らない） */
export function resolveTemplate<
  P extends TemplateProps & { style?: CSSProperties },
>(props: P) {
  const { template, ...rest } = props;
  if (!template) return { className: "", rest };
  const t = typeof template === "string" ? { base: template } : template;
  const vars: Record<string, string> = { "--grid-cols": t.base };
  if (t["@2xl"]) vars["--grid-cols-2xl"] = t["@2xl"];
  return {
    className: t["@2xl"]
      ? "grid-cols-(--grid-cols) @2xl:grid-cols-(--grid-cols-2xl)"
      : "grid-cols-(--grid-cols)",
    rest: { ...rest, style: { ...vars, ...rest.style } as CSSProperties },
  };
}
