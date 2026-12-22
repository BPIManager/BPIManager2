import { describe, expect, it } from "vitest";
import { isSubmitKey } from "@/utils/common/isSubmitKey";

const ev = (key: string, isComposing: boolean) => ({ key, nativeEvent: { isComposing } });

describe("isSubmitKey", () => {
  it("Enter なら送信", () => expect(isSubmitKey(ev("Enter", false))).toBe(true));
  it("変換確定の Enter は送信しない", () => expect(isSubmitKey(ev("Enter", true))).toBe(false));
  it("Enter 以外は送信しない", () => expect(isSubmitKey(ev("a", false))).toBe(false));
});
