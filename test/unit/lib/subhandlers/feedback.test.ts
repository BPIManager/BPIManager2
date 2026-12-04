import { afterEach, describe, expect, it, vi } from "vitest";
import { submitFeedback } from "@/lib/subhandlers/feedback";
import { FEEDBACK_ENTRY, FEEDBACK_FORM_RESPONSE_URL } from "@/constants/site/feedbackForm";

/** 失敗なら HTTP ステータス、成功なら 200 */
const status = (r: Awaited<ReturnType<typeof submitFeedback>>) => (r.ok ? 200 : r.status);

const valid = { kind: "bug", target: "https://example.com/x", detail: "壊れた", contact: "a@example.com", log: "line" };

describe("submitFeedback", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("必須項目が無ければ Google へ送らずに 400", async () => {
    const fetch = vi.fn();
    vi.stubGlobal("fetch", fetch);
    expect(status(await submitFeedback({}, ""))).toBe(400);
    expect(status(await submitFeedback({ ...valid, detail: "  " }, ""))).toBe(400);
    expect(status(await submitFeedback({ ...valid, kind: "other" }, ""))).toBe(400);
    expect(fetch).not.toHaveBeenCalled();
  });

  it("フォームの entry 名で、種別は選択肢の文言にして送る", async () => {
    const fetch = vi.fn().mockResolvedValue(new Response("", { status: 200 }));
    vi.stubGlobal("fetch", fetch);
    const r = await submitFeedback(valid, "uid1");
    expect(r.ok).toBe(true);
    const [url, init] = fetch.mock.calls[0]!;
    expect(url).toBe(FEEDBACK_FORM_RESPONSE_URL);
    const body = init.body as URLSearchParams;
    expect(body.get(FEEDBACK_ENTRY.kind)).toBe("不具合報告");
    expect(body.get(FEEDBACK_ENTRY.detail)).toBe("壊れた");
    expect(body.get(FEEDBACK_ENTRY.uid)).toBe("uid1");
    expect(body.get(FEEDBACK_ENTRY.contact)).toBe("a@example.com");
    expect(body.get(FEEDBACK_ENTRY.log)).toBe("line");
  });

  it("Google が受け付けなければ 502", async () => {
    vi.stubGlobal("fetch", vi.fn().mockResolvedValue(new Response("", { status: 400 })));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(status(await submitFeedback(valid, ""))).toBe(502);
  });
});
