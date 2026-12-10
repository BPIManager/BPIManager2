import { describe, it, expect, vi, beforeEach } from "vitest";
import path from "path";

const readFileMock = vi.fn();

vi.mock("fs/promises", () => ({
  default: { readFile: (...a: unknown[]) => readFileMock(...a) },
}));

import {
  readPublicDataFile,
  resolvePublicDataPath,
} from "@/lib/subhandlers/publicData";

const root = path.join(process.cwd(), "public/data");

beforeEach(() => vi.clearAllMocks());

describe("resolvePublicDataPath", () => {
  it("public/data 配下の JSON は絶対パスにする", () => {
    expect(
      resolvePublicDataPath(["info", "arena_official", "34", "active.json"]),
    ).toBe(path.join(root, "info/arena_official/34/active.json"));
  });

  it("単一文字列のパスも受け付ける", () => {
    expect(resolvePublicDataPath("a.json")).toBe(path.join(root, "a.json"));
  });

  it("配下から出るパスは null", () => {
    expect(resolvePublicDataPath(["..", "..", ".env.json"])).toBeNull();
    expect(resolvePublicDataPath(["info", "..", "..", "x.json"])).toBeNull();
    expect(resolvePublicDataPath(["..", "data.json"])).toBeNull();
  });

  it("JSON 以外・空は null", () => {
    expect(resolvePublicDataPath(["info", "secret.txt"])).toBeNull();
    expect(resolvePublicDataPath(undefined)).toBeNull();
    expect(resolvePublicDataPath([])).toBeNull();
  });
});

describe("readPublicDataFile", () => {
  it("ファイルの中身をそのまま ok", async () => {
    readFileMock.mockResolvedValue('{"byClass":{}}');
    expect(await readPublicDataFile(["x", "active.json"])).toEqual({
      ok: true,
      body: '{"byClass":{}}',
    });
    expect(readFileMock).toHaveBeenCalledWith(
      path.join(root, "x/active.json"),
      "utf-8",
    );
  });

  it("読めなければ err(404)", async () => {
    readFileMock.mockRejectedValue(new Error("ENOENT"));
    expect(await readPublicDataFile(["x.json"])).toMatchObject({
      ok: false,
      status: 404,
    });
  });

  it("不正なパスは読まずに err(404)", async () => {
    expect(await readPublicDataFile(["..", "x.json"])).toMatchObject({
      ok: false,
      status: 404,
    });
    expect(readFileMock).not.toHaveBeenCalled();
  });
});
