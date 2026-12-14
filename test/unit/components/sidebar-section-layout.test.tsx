import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import Link from "next/link";
import SidebarSection from "@/components/partials/common/Sidebar/Section/ui";

describe("sidebar section hierarchy", () => {
  it.each([
    [true, "pl-6"],
    [false, "group-hover/sidebar:pl-6"],
  ])("indents the children when expanded=%s", (expanded, indentation) => {
    const html = renderToStaticMarkup(
      <SidebarSection label="ライバル" isOpen onOpenChange={() => {}} expanded={expanded}>
        <Link href="/rivals">ライバル一覧</Link>
      </SidebarSection>,
    );
    const content = html.match(/<div[^>]*data-slot="collapsible-content"[^>]*>/)?.[0];
    expect(content).toContain(indentation);
    expect(html).toContain("ライバル一覧");
  });
});
