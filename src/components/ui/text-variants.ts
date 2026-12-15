export type TextVariant =
  | "inherit"
  | "body"
  | "muted"
  | "supporting"
  | "supporting-relaxed"
  | "caption"
  | "field-label"
  | "field-hint"
  | "strong"
  | "strong-small"
  | "muted-strong-small"
  | "choice-label"
  | "inline-link"
  | "disclosure-summary"
  | "disclosure-summary-focus"
  | "field-error"
  | "danger-mark"
  | "eyebrow"
  | "section-eyebrow";

export const TEXT_VARIANTS: Record<TextVariant, string> = {
  inherit: "",
  body: "text-xs text-bpim-text",
  muted: "text-xs text-bpim-muted",
  supporting: "text-xs text-bpim-muted",
  "supporting-relaxed": "text-xs leading-relaxed text-bpim-muted",
  caption: "text-xs text-bpim-muted",
  "field-label": "text-xs font-bold text-bpim-muted",
  "field-hint": "text-xs text-bpim-muted",
  strong: "text-sm font-bold text-bpim-text",
  "strong-small": "text-xs font-bold text-bpim-text",
  "muted-strong-small": "text-xs font-bold text-bpim-muted",
  "choice-label": "inline-flex cursor-pointer items-center gap-2 text-sm font-normal",
  "inline-link": "underline underline-offset-4 hover:text-bpim-text",
  "disclosure-summary": "cursor-pointer text-bpim-muted",
  "disclosure-summary-focus":
    "cursor-pointer focus-visible:outline-2 focus-visible:outline-bpim-primary",
  "field-error": "text-sm text-bpim-danger",
  "danger-mark": "text-bpim-danger",
  eyebrow: "text-xs font-bold text-bpim-muted",
  "section-eyebrow": "text-sm font-bold text-bpim-muted",
};
