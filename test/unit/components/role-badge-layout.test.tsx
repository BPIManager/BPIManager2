import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import RoleBadge from "@/components/partials/common/Badge/UserRole";

vi.mock("@/hooks/common/useTranslation", () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}));

describe("role badge", () => {
  it("keeps the icon and full role label on one line", () => {
    const html = renderToStaticMarkup(
      <RoleBadge role="developer" description="Developer" grantedAt="2025-01-01" variant="full" size="small" />,
    );
    expect(html).toContain("inline-flex");
    expect(html).toContain("items-center");
    expect(html).toContain("whitespace-nowrap");
    expect(html).toContain("shrink-0");
    expect(html).toContain("Developer");
  });
});
