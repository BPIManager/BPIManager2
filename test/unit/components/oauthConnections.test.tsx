// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { OAuthConnection } from "@/types/auth/oauthConnections";

const revoke = vi.fn().mockResolvedValue(undefined);
let state: { connections?: OAuthConnection[]; error?: Error } = {};
vi.mock("@/hooks/users/useOAuthConnections", () => ({
  useOAuthConnections: () => ({ connections: state.connections, error: state.error, isLoading: false, isRevoking: false, revoke }),
}));

const { default: OAuthConnections } = await import("@/components/partials/modal/OAuthClient/Connections");

afterEach(() => {
  cleanup();
  revoke.mockClear();
});

describe("OAuthConnections", () => {
  it("確認してから、選んだクライアントの連携だけを解除する", async () => {
    const base = { connectedAt: "2026-12-01T00:00:00Z", expiresAt: "2027-03-01T00:00:00Z" };
    state = {
      connections: [
        { ...base, clientId: "c1", clientName: "Claude", redirectHosts: ["claude.ai"] },
        { ...base, clientId: "c2", clientName: null, redirectHosts: ["example.com"] },
      ],
    };
    render(<OAuthConnections />);
    expect(screen.getByText("Claude")).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: "連携を解除" })[1]!);
    expect(revoke).not.toHaveBeenCalled();
    expect(await screen.findByText(/example\.com との連携を解除しますか/)).toBeTruthy();
    const buttons = screen.getAllByRole("button", { name: "連携を解除" });
    fireEvent.click(buttons[buttons.length - 1]!);
    await waitFor(() => expect(revoke).toHaveBeenCalledWith("c2"));
  });

  it("0 件と取得失敗を分けて出す", () => {
    state = { connections: [] };
    const { unmount } = render(<OAuthConnections />);
    expect(screen.getByText("連携中のクライアントはありません")).toBeTruthy();
    unmount();
    state = { error: new Error("x") };
    render(<OAuthConnections />);
    expect(screen.queryByText("連携中のクライアントはありません")).toBeNull();
  });
});
