import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";
import Text from "@/components/ui/complex/typography/text";

describe("shared design baselines", () => {
  it.each(["xs", "sm", "md", "lg", "xl"] as const)(
    "uses the same typography and icon gap for the %s button",
    (size) => {
      const html = renderToStaticMarkup(<Button size={size}>Save</Button>);
      expect(html).toContain("text-xs");
      expect(html).toContain("font-bold");
      expect(html).toContain("gap-1.5");
      expect(html).not.toMatch(/\btext-(?:sm|base|lg)\b/);
    },
  );

  it.each(["body", "caption", "field-label", "field-hint", "eyebrow"] as const)(
    "uses the shared text scale for %s",
    (variant) => {
      const html = renderToStaticMarkup(<Text variant={variant}>Label</Text>);
      expect(html).toContain("text-xs");
      expect(html).not.toContain("uppercase");
      expect(html).not.toContain("tracking-widest");
    },
  );

  it("respects an explicit weight on a custom button without adding the default weight", () => {
    const custom = renderToStaticMarkup(<Button variant="unstyled">Item</Button>);
    const bold = renderToStaticMarkup(
      <Button variant="unstyled" weight="bold">Item</Button>,
    );
    expect(custom).not.toContain("font-bold");
    expect(bold).toContain("font-bold");
  });
});
