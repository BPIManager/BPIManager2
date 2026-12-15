import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";
import { getLayoutStyleClasses } from "@/components/ui/complex/layout/layout";

describe("button and layout styles", () => {
  it("keeps custom card buttons free of the default button size and background", () => {
    const html = renderToStaticMarkup(
      <Button variant="unstyled" display="flex" padding="lg" onClick={() => {}}>
        Rival
      </Button>,
    );

    expect(html).toMatch(/^<button\b/);
    expect(html).toContain("flex");
    expect(html).toContain("p-3");
    expect(html).not.toContain("h-8");
    expect(html).not.toContain("bg-bpim-primary");
  });

  it("retains the standard primary button styling", () => {
    const html = renderToStaticMarkup(<Button>Save</Button>);
    expect(html).toContain("h-8");
    expect(html).toContain("bg-bpim-primary");
  });

  it.each([
    ["column", "flex-col"],
    ["row", "flex-row"],
  ] as const)("sets the button flex direction to %s", (direction, className) => {
    const html = renderToStaticMarkup(
      <Button variant="unstyled" display="flex" direction={direction}>
        <span>Title</span>
        <span>Description</span>
      </Button>,
    );

    const classes = html.match(/class="([^"]+)"/)?.[1].split(" ");
    expect(classes).toContain("flex");
    expect(classes).toContain(className);
  });

  it("lets callers override layout props for context-specific button sizing", () => {
    const html = renderToStaticMarkup(
      <Button fullWidth height="9" className="h-8 w-auto">編集</Button>,
    );
    expect(html).toContain("h-8");
    expect(html).toContain("w-auto");
    expect(html).not.toContain("h-9");
    expect(html).not.toContain("w-full");
  });

  it("applies a border only to the requested side", () => {
    const classes = getLayoutStyleClasses({ border: "default", borderSide: "bottom" });
    expect(classes.split(" ")).toContain("border-b");
    expect(classes.split(" ")).toContain("border-bpim-border");
    expect(classes.split(" ")).not.toContain("border");

    expect(getLayoutStyleClasses({ border: "strong", borderSide: "top" }))
      .toContain("border-t-2");
    expect(getLayoutStyleClasses({ border: "default" }).split(" "))
      .toContain("border");
  });
});
