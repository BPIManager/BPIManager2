import { describe, it, expect } from "vitest";
import { createEventLoopYielder } from "@/utils/common/eventLoop";

const busyWait = (ms: number) => {
  const end = performance.now() + ms;
  while (performance.now() < end) {
    // 同期計算の代わり
  }
};

describe("createEventLoopYielder", () => {
  it("区切りの時間を過ぎていれば、待っている他の処理を先に通すこと", async () => {
    const yieldToOthers = createEventLoopYielder(5);
    let otherRan = false;
    setImmediate(() => {
      otherRan = true;
    });
    busyWait(10);
    await yieldToOthers();
    expect(otherRan).toBe(true);
  });

  it("区切りの時間に満たなければ、処理を手放さないこと", async () => {
    const yieldToOthers = createEventLoopYielder(10_000);
    let otherRan = false;
    setImmediate(() => {
      otherRan = true;
    });
    await yieldToOthers();
    expect(otherRan).toBe(false);
  });
});
