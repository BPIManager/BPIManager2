import { readFileSync, readdirSync } from "fs";
import { join } from "path";
import { describe, expect, it } from "vitest";
import { RECIPES, TOOL_GROUPS } from "@/constants/mcp/guideContent";
import { TOOL_REFERENCE } from "@/constants/mcp/toolReference";

const dir = join(process.cwd(), "src/lib/mcp/tools");
const registered = readdirSync(dir).flatMap((file) => {
  const name = /registerTool\(\s*"([^"]+)"/.exec(readFileSync(join(dir, file), "utf-8"));
  return name ? [name[1]!] : [];
});
const documented = TOOL_GROUPS.flatMap((g) => g.tools.map((t) => t.tool));

describe("MCP の使い方ページ", () => {
  it("公開しているツールを、漏れなく1回ずつ載せている", () => {
    expect([...documented].sort()).toEqual([...registered].sort());
  });

  it("スキル一覧は、頼み方の例と同じ順で全ツールを載せている", () => {
    expect(TOOL_REFERENCE.map((t) => t.tool)).toEqual(documented);
  });

  it("応用編で使うツールは、どれも実在する", () => {
    for (const recipe of RECIPES) for (const tool of recipe.tools) expect(documented).toContain(tool);
  });
});
