// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import StatTile from "@/components/ui/complex/data/stat-tile/stat-tile";

afterEach(cleanup);

describe("StatTile", () => {
  it("ラベル・値・単位・補足を表示する", () => {
    render(
      <StatTile label="更新した譜面" value="128" unit="曲" sub="前月比 +12" />,
    );
    for (const text of ["更新した譜面", "128", "曲", "前月比 +12"]) {
      expect(screen.getByText(text)).toBeTruthy();
    }
  });
});
