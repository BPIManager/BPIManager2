import { describe, expect, it } from "vitest";
import { looseTitle } from "@/utils/songs/looseTitle";

describe("looseTitle", () => {
  it("空白と記号の違いを無視する", () => {
    expect(looseTitle("VOX UP")).toBe("VOXUP");
    expect(looseTitle("VOX　UP")).toBe("VOXUP");
    expect(looseTitle("A-B・C!？")).toBe("ABC");
  });
  it("記号だけの曲名は空になる", () => {
    expect(looseTitle("-!")).toBe("");
  });
});
