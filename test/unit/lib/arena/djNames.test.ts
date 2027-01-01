import { mkdtempSync, rmSync, writeFileSync } from "fs";
import { tmpdir } from "os";
import { join } from "path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";

const latest = vi.hoisted(() => ({ current: null as unknown }));
vi.mock("@/lib/arena/latestRanking", () => ({ getLatestDateJson: () => {
    if (latest.current instanceof Error) throw latest.current;
    return latest.current;
  } }));

const { buildDjNameIndex, findIidxIdsByDjName } = await import("@/lib/arena/djNames");

const ranking = (...players: object[]) => ({ grades: [{ grade_id: 0, players }] });

describe("buildDjNameIndex", () => {
  it("同じ DJ NAME の人をまとめ、同じ人の重複と、ID か名前のない行を捨てる", () => {
    const index = buildDjNameIndex(
      ranking({ id: "1234-5678", name: "ABC", arena_class: "a1" }, { id: "8765-4321", name: "abc " }, { id: "12345678", name: "ABC", arena_class: "a1" }, { id: "", name: "ABC" }, { id: "1111-1111" }),
    );
    expect([...index]).toEqual([
      ["ABC", [{ iidxId: "12345678", arenaClass: "A1" }, { iidxId: "87654321", arenaClass: null }]],
    ]);
  });
});

describe("findIidxIdsByDjName", () => {
  const dir = mkdtempSync(join(tmpdir(), "djnames-"));
  const file = join(dir, "latest.json");
  const save = (content: string, mtimeMs: number) => {
    writeFileSync(file, content);
    latest.current = { absolutePath: file, sourceFile: "33/latest.json", mtimeMs };
  };
  beforeEach(() => vi.spyOn(console, "warn").mockImplementation(() => {}));
  afterAll(() => rmSync(dir, { recursive: true }));

  it("大文字・小文字と全角・半角を区別せず、完全一致だけを返す", async () => {
    save(JSON.stringify(ranking({ id: "1234-5678", name: "ABC" })), 1);
    expect(await findIidxIdsByDjName(" ａｂｃ ")).toEqual(["12345678"]);
    expect(await findIidxIdsByDjName("AB")).toEqual([]);
    expect(await findIidxIdsByDjName("  ")).toEqual([]);
  });

  it("同じ名前のファイルが上書きされたら読み直す", async () => {
    save(JSON.stringify(ranking({ id: "8765-4321", name: "ABC" })), 2);
    expect(await findIidxIdsByDjName("ABC")).toEqual(["87654321"]);
  });

  it("ランキングがない・壊れているときは空を返し、直れば読める", async () => {
    latest.current = null;
    expect(await findIidxIdsByDjName("ABC")).toEqual([]);
    latest.current = new Error("EACCES");
    expect(await findIidxIdsByDjName("ABC")).toEqual([]);
    save("{", 3);
    expect(await findIidxIdsByDjName("ABC")).toEqual([]);
    save(JSON.stringify(ranking({ id: "1234-5678", name: "ABC" })), 3);
    expect(await findIidxIdsByDjName("ABC")).toEqual(["12345678"]);
  });

  it("DJ NAME の項目が見つからなければ警告する", async () => {
    save(JSON.stringify(ranking({ id: "1234-5678", unknown: "ABC" })), 4);
    expect(await findIidxIdsByDjName("ABC")).toEqual([]);
    expect(console.warn).toHaveBeenCalledWith(expect.stringContaining("DJ NAME を読み取れませんでした"));
  });
});
