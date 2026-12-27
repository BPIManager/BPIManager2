import { beforeEach, describe, expect, it, vi } from "vitest";

const getHeadInfo = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/domains/users", () => ({ usersRepo: { getHeadInfo } }));

import { getServerSideProps } from "@/pages/users/[userId]";

const load = () =>
  getServerSideProps({ params: { userId: "u1" } } as never) as Promise<unknown>;
const user = {
  userName: "TESTER",
  iidxId: "00000000",
  profileText: null,
  profileImage: null,
};

describe("ユーザーページの head 情報", () => {
  beforeEach(() => {
    getHeadInfo.mockReset();
  });

  it("公開ユーザーは、最初の HTML に載せる情報を返す", async () => {
    getHeadInfo.mockResolvedValue({ ...user, isPublic: 1 });
    expect(await load()).toEqual({ props: { head: user } });
  });

  it("非公開・存在しないユーザーは、名前などを一切返さない", async () => {
    getHeadInfo.mockResolvedValue({ ...user, isPublic: 0 });
    expect(await load()).toEqual({ props: { head: "hidden" } });
    getHeadInfo.mockResolvedValue(undefined);
    expect(await load()).toEqual({ props: { head: "hidden" } });
  });

  it("DB の失敗では、検索から外す指定をしない", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    getHeadInfo.mockRejectedValue(new Error("down"));
    expect(await load()).toEqual({ props: { head: null } });
  });
});
